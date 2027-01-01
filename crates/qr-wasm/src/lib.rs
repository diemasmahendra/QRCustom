use qr_core::art::{
    art_qr_from_matrix, generate_art_qr, plan_repairs, plan_repairs_for_matrix,
};
use qr_core::color::assess_scannability;
use qr_core::qr::{generate_qr_matrix, EcLevel};
use qr_core::qris::{build_qris_with_amount, crc16_ccitt_false, parse_qris, QrisFee};
use wasm_bindgen::prelude::*;

fn parse_ec(level: &str) -> EcLevel {
    match level.to_uppercase().as_str() {
        "L" => EcLevel::L,
        "Q" => EcLevel::Q,
        "H" => EcLevel::H,
        _ => EcLevel::M,
    }
}

#[wasm_bindgen]
pub fn wasm_generate_qr(data: &str, ec_level: &str) -> Result<JsValue, JsValue> {
    let matrix = generate_qr_matrix(data, parse_ec(ec_level))
        .map_err(|e| JsValue::from_str(&e.to_string()))?;
    serde_wasm_bindgen::to_value(&matrix).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_parse_qris(raw: &str) -> Result<JsValue, JsValue> {
    let info = parse_qris(raw).map_err(|e| JsValue::from_str(&e.to_string()))?;
    serde_wasm_bindgen::to_value(&info).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_build_qris(
    raw: &str,
    amount: Option<u64>,
    fee_type: Option<String>,
    fee_value: Option<f64>,
) -> Result<String, JsValue> {
    let fee = match (fee_type.as_deref(), fee_value) {
        (Some("fixed"), Some(v)) if v > 0.0 => Some(QrisFee::Fixed { amount: v as u64 }),
        (Some("percent"), Some(v)) if v > 0.0 => Some(QrisFee::Percent { percent: v }),
        _ => None,
    };

    build_qris_with_amount(raw, amount, fee).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_assess_scannability(fg_hex: &str, bg_hex: &str) -> Result<JsValue, JsValue> {
    let report =
        assess_scannability(fg_hex, bg_hex).map_err(|e| JsValue::from_str(&e.to_string()))?;
    serde_wasm_bindgen::to_value(&report).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_generate_art_qr(data: &str, min_version: u8) -> Result<JsValue, JsValue> {
    let art = generate_art_qr(data, min_version).map_err(|e| JsValue::from_str(&e.to_string()))?;
    serde_wasm_bindgen::to_value(&art).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_plan_repairs(
    data: &str,
    min_version: u8,
    conflicts: &[u8],
    priority: &[u8],
    margin: u8,
) -> Result<Vec<u8>, JsValue> {
    plan_repairs(data, min_version, conflicts, priority, margin)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_art_qr_from_matrix(modules: &[u8], size: usize) -> Result<JsValue, JsValue> {
    let art = art_qr_from_matrix(modules, size).map_err(|e| JsValue::from_str(&e.to_string()))?;
    serde_wasm_bindgen::to_value(&art).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_plan_repairs_for_matrix(
    modules: &[u8],
    size: usize,
    conflicts: &[u8],
    priority: &[u8],
    margin: u8,
) -> Result<Vec<u8>, JsValue> {
    plan_repairs_for_matrix(modules, size, conflicts, priority, margin)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn wasm_sample_qris() -> String {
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
        ("60", "JAKARTA SELATAN"),
        ("61", "12190"),
    ];
    let mut s = String::new();
    for (t, v) in parts {
        s.push_str(&format!("{t}{:02}{v}", v.len()));
    }
    s.push_str("6304");
    let crc = crc16_ccitt_false(s.as_bytes());
    s.push_str(&format!("{crc:04X}"));
    s
}
