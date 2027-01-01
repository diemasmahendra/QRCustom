use crate::QrCoreError;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScannabilityReport {
    pub contrast_ratio: f64,
    pub rating: String,
    pub scannable: bool,
    pub message: String,
}

fn parse_hex_rgb(hex: &str) -> Result<(u8, u8, u8), QrCoreError> {
    let clean = hex.trim().trim_start_matches('#');
    let expanded = if clean.len() == 3 {
        clean
            .chars()
            .flat_map(|c| [c, c])
            .collect::<String>()
    } else if clean.len() >= 6 {
        clean[..6].to_string()
    } else {
        return Err(QrCoreError::InvalidColor(format!(
            "Expected hex color like #112233, got '{hex}'"
        )));
    };

    let r = u8::from_str_radix(&expanded[0..2], 16)
        .map_err(|_| QrCoreError::InvalidColor(hex.to_string()))?;
    let g = u8::from_str_radix(&expanded[2..4], 16)
        .map_err(|_| QrCoreError::InvalidColor(hex.to_string()))?;
    let b = u8::from_str_radix(&expanded[4..6], 16)
        .map_err(|_| QrCoreError::InvalidColor(hex.to_string()))?;

    Ok((r, g, b))
}

fn linearize_channel(c: u8) -> f64 {
    let srgb = (c as f64) / 255.0;
    if srgb <= 0.03928 {
        srgb / 12.92
    } else {
        ((srgb + 0.055) / 1.055).powf(2.4)
    }
}

fn relative_luminance(r: u8, g: u8, b: u8) -> f64 {
    0.2126 * linearize_channel(r)
        + 0.7152 * linearize_channel(g)
        + 0.0722 * linearize_channel(b)
}

/// Computes WCAG contrast ratio between two hex colors (1.0 ..= 21.0).
pub fn contrast_ratio(fg_hex: &str, bg_hex: &str) -> Result<f64, QrCoreError> {
    let (fr, fg, fb) = parse_hex_rgb(fg_hex)?;
    let (br, bg, bb) = parse_hex_rgb(bg_hex)?;
    let l1 = relative_luminance(fr, fg, fb);
    let l2 = relative_luminance(br, bg, bb);
    let (lighter, darker) = if l1 > l2 { (l1, l2) } else { (l2, l1) };
    Ok((lighter + 0.05) / (darker + 0.05))
}

pub fn assess_scannability(fg_hex: &str, bg_hex: &str) -> Result<ScannabilityReport, QrCoreError> {
    let ratio = contrast_ratio(fg_hex, bg_hex)?;
    let rounded = (ratio * 100.0).round() / 100.0;

    let (rating, scannable, message) = if rounded >= 7.0 {
        (
            "excellent",
            true,
            "Kontras sangat tinggi — mudah di-scan di semua kondisi cahaya.",
        )
    } else if rounded >= 4.5 {
        (
            "good",
            true,
            "Kontras baik — aman untuk dicetak dan di-scan kamera HP.",
        )
    } else if rounded >= 3.0 {
        (
            "warning",
            true,
            "Kontras cukup rendah — uji scan dulu sebelum dicetak massal.",
        )
    } else {
        (
            "poor",
            false,
            "Kontras terlalu rendah! QR kemungkinan besar gagal di-scan.",
        )
    };

    Ok(ScannabilityReport {
        contrast_ratio: rounded,
        rating: rating.to_string(),
        scannable,
        message: message.to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn black_on_white_has_max_contrast() {
        let report = assess_scannability("#000000", "#FFFFFF").unwrap();
        assert!((report.contrast_ratio - 21.0).abs() < 0.01);
        assert_eq!(report.rating, "excellent");
        assert!(report.scannable);
    }

    #[test]
    fn similar_colors_fail_scannability() {
        let report = assess_scannability("#CCCCCC", "#FFFFFF").unwrap();
        assert!(!report.scannable);
        assert_eq!(report.rating, "poor");
    }
}
