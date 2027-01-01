use crate::QrCoreError;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QrisTag {
    pub tag: String,
    pub value: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QrisInfo {
    pub payload_format: String,
    pub is_dynamic: bool,
    pub merchant_name: String,
    pub merchant_city: String,
    pub nmid: Option<String>,
    pub acquirer: Option<String>,
    pub merchant_criteria: Option<String>,
    pub mcc: Option<String>,
    pub currency: Option<String>,
    pub amount: Option<String>,
    pub country_code: Option<String>,
    pub crc: String,
    pub crc_valid: bool,
    pub tags: Vec<QrisTag>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum QrisFee {
    Fixed { amount: u64 },
    Percent { percent: f64 },
}

/// Computes CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF).
pub fn crc16_ccitt_false(data: &[u8]) -> u16 {
    let mut crc: u16 = 0xFFFF;
    for &byte in data {
        crc ^= (byte as u16) << 8;
        for _ in 0..8 {
            if (crc & 0x8000) != 0 {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc <<= 1;
            }
        }
    }
    crc
}

/// Parses an EMVCo TLV string into ordered `(tag, value)` pairs.
fn parse_tlv_pairs(input: &str) -> Result<Vec<(String, String)>, QrCoreError> {
    let mut pairs = Vec::new();
    let mut rest = input.trim();

    while !rest.is_empty() {
        if rest.len() < 4 {
            return Err(QrCoreError::InvalidQris(
                "Truncated TLV header in QRIS payload".into(),
            ));
        }

        let tag = &rest[0..2];
        let len_str = &rest[2..4];
        let len: usize = len_str.parse().map_err(|_| {
            QrCoreError::InvalidQris(format!("Invalid TLV length '{len_str}' for tag {tag}"))
        })?;

        let value_start = 4;
        let value_end = value_start + len;
        if rest.len() < value_end {
            return Err(QrCoreError::InvalidQris(format!(
                "Value shorter than declared length {len} for tag {tag}"
            )));
        }

        let value = &rest[value_start..value_end];
        pairs.push((tag.to_string(), value.to_string()));
        rest = &rest[value_end..];
    }

    Ok(pairs)
}

/// Parses a QRIS string and extracts merchant metadata and CRC validity.
pub fn parse_qris(raw: &str) -> Result<QrisInfo, QrCoreError> {
    let trimmed = raw.trim();
    if trimmed.len() < 12 {
        return Err(QrCoreError::InvalidQris("Payload too short".into()));
    }

    let pairs = parse_tlv_pairs(trimmed)?;
    let mut map: BTreeMap<String, String> = BTreeMap::new();
    for (k, v) in &pairs {
        map.insert(k.clone(), v.clone());
    }

    let payload_format = map
        .get("00")
        .cloned()
        .ok_or_else(|| QrCoreError::InvalidQris("Missing tag 00 (Payload Format)".into()))?;

    let crc = map
        .get("63")
        .cloned()
        .ok_or_else(|| QrCoreError::InvalidQris("Missing tag 63 (CRC)".into()))?;

    let crc_valid = if let Some(crc_pos) = trimmed.rfind("6304") {
        let data_for_crc = &trimmed[..crc_pos + 4];
        let expected = format!("{:04X}", crc16_ccitt_false(data_for_crc.as_bytes()));
        expected == crc.to_uppercase()
    } else {
        false
    };

    let is_dynamic = map.get("01").map(|v| v == "12").unwrap_or(false);
    let merchant_name = map.get("59").cloned().unwrap_or_default();
    let merchant_city = map.get("60").cloned().unwrap_or_default();

    let mut nmid = None;
    let mut acquirer = None;
    let mut merchant_criteria = None;

    // Extract National Merchant ID (tag 51) if present
    if let Some(tag51) = map.get("51") {
        if let Ok(sub) = parse_tlv_pairs(tag51) {
            for (sk, sv) in sub {
                match sk.as_str() {
                    "00" if acquirer.is_none() => acquirer = Some(sv),
                    "02" => nmid = Some(sv),
                    "03" => merchant_criteria = Some(sv),
                    _ => {}
                }
            }
        }
    }

    // Fallback to tags 26..=45 for acquirer/merchant info
    for tag_num in 26..=45 {
        let key = format!("{tag_num:02}");
        if let Some(val) = map.get(&key) {
            if let Ok(sub) = parse_tlv_pairs(val) {
                for (sk, sv) in sub {
                    match sk.as_str() {
                        "00" if acquirer.is_none() => acquirer = Some(sv),
                        "02" if nmid.is_none() => nmid = Some(sv),
                        "03" if merchant_criteria.is_none() => merchant_criteria = Some(sv),
                        _ => {}
                    }
                }
            }
        }
    }

    let tags = pairs
        .into_iter()
        .map(|(tag, value)| QrisTag { tag, value })
        .collect();

    Ok(QrisInfo {
        payload_format,
        is_dynamic,
        merchant_name,
        merchant_city,
        nmid,
        acquirer,
        merchant_criteria,
        mcc: map.get("52").cloned(),
        currency: map.get("53").cloned(),
        amount: map.get("54").cloned(),
        country_code: map.get("58").cloned(),
        crc,
        crc_valid,
        tags,
    })
}

/// Converts or updates a QRIS payload with an optional transaction amount and fee,
/// recalculating tag 01 (static vs dynamic) and tag 63 (CRC-16).
pub fn build_qris_with_amount(
    raw: &str,
    amount: Option<u64>,
    fee: Option<QrisFee>,
) -> Result<String, QrCoreError> {
    let trimmed = raw.trim();
    let pairs = parse_tlv_pairs(trimmed)?;

    let mut map: BTreeMap<String, String> = BTreeMap::new();
    for (k, v) in pairs {
        if k != "63" {
            map.insert(k, v);
        }
    }

    if !map.contains_key("00") || !map.contains_key("59") {
        return Err(QrCoreError::InvalidQris(
            "Payload does not appear to be a valid QRIS string".into(),
        ));
    }

    match amount {
        Some(amt) if amt > 0 => {
            map.insert("01".into(), "12".into());
            map.insert("54".into(), amt.to_string());
        }
        _ => {
            map.insert("01".into(), "11".into());
            map.remove("54");
        }
    }

    map.remove("55");
    map.remove("56");
    map.remove("57");

    if let Some(fee_cfg) = fee {
        match fee_cfg {
            QrisFee::Fixed { amount: fee_amt } if fee_amt > 0 => {
                map.insert("55".into(), "02".into());
                map.insert("56".into(), fee_amt.to_string());
            }
            QrisFee::Percent { percent } if percent > 0.0 => {
                map.insert("55".into(), "03".into());
                let formatted = format!("{percent:.2}")
                    .trim_end_matches('0')
                    .trim_end_matches('.')
                    .to_string();
                map.insert("57".into(), formatted);
            }
            _ => {}
        }
    }

    let mut body = String::new();
    for (tag, val) in &map {
        body.push_str(&format!("{tag}{:02}{val}", val.len()));
    }
    body.push_str("6304");

    let crc = crc16_ccitt_false(body.as_bytes());
    body.push_str(&format!("{crc:04X}"));
    Ok(body)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_qris() -> String {
        let base = concat!(
            "000201",
            "010211",
            "26610014COM.GO-JEK.WWW01189360091430000012340215ID10200123456780303UMI",
            "51440014ID.CO.QRIS.WWW0215ID10200123456780303UMI",
            "52045499",
            "5303360",
            "5802ID",
            "5911KOPI NUSANTARA",
            "6007JAKARTA",
            "610512190",
            "6304"
        );
        // Fix tag 59 length: "KOPI NUSANTARA" is 14 chars, let's build cleanly
        let parts = [
            ("00", "01"),
            ("01", "11"),
            (
                "26",
                "0014COM.GO-JEK.WWW01189360091430000012340215ID10200123456780303UMI",
            ),
            ("51", "0014ID.CO.QRIS.WWW0215ID10200123456780303UMI"),
            ("52", "5499"),
            ("53", "360"),
            ("58", "ID"),
            ("59", "KOPI NUSANTARA"),
            ("60", "JAKARTA"),
            ("61", "12190"),
        ];
        let _ = base;
        let mut s = String::new();
        for (t, v) in parts {
            s.push_str(&format!("{t}{:02}{v}", v.len()));
        }
        s.push_str("6304");
        let crc = crc16_ccitt_false(s.as_bytes());
        s.push_str(&format!("{crc:04X}"));
        s
    }

    #[test]
    fn parses_static_qris_and_validates_crc() {
        let qris = sample_qris();
        let info = parse_qris(&qris).unwrap();
        assert!(info.crc_valid);
        assert!(!info.is_dynamic);
        assert_eq!(info.merchant_name, "KOPI NUSANTARA");
        assert_eq!(info.merchant_city, "JAKARTA");
        assert_eq!(info.nmid.as_deref(), Some("ID1020012345678"));
        assert_eq!(info.currency.as_deref(), Some("360"));
    }

    #[test]
    fn converts_static_qris_to_dynamic_with_amount() {
        let qris = sample_qris();
        let dynamic = build_qris_with_amount(&qris, Some(25000), None).unwrap();
        let info = parse_qris(&dynamic).unwrap();
        assert!(info.crc_valid);
        assert!(info.is_dynamic);
        assert_eq!(info.amount.as_deref(), Some("25000"));
    }
}
