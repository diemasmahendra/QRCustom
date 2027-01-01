use crate::QrCoreError;
use qrcode::{Color, EcLevel as QrLibEcLevel, QrCode};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "UPPERCASE")]
pub enum EcLevel {
    L,
    #[default]
    M,
    Q,
    H,
}

impl From<EcLevel> for QrLibEcLevel {
    fn from(level: EcLevel) -> Self {
        match level {
            EcLevel::L => QrLibEcLevel::L,
            EcLevel::M => QrLibEcLevel::M,
            EcLevel::Q => QrLibEcLevel::Q,
            EcLevel::H => QrLibEcLevel::H,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QrMatrix {
    pub size: usize,
    pub modules: Vec<u8>,
    pub finder_mask: Vec<u8>,
    pub ec_level: EcLevel,
}

/// Returns true if `(row, col)` falls inside one of the three 7x7 finder patterns.
fn is_finder_module(row: usize, col: usize, size: usize) -> bool {
    let top_left = row < 7 && col < 7;
    let top_right = row < 7 && col >= size.saturating_sub(7);
    let bottom_left = row >= size.saturating_sub(7) && col < 7;
    top_left || top_right || bottom_left
}

/// Generates a QR matrix and separates finder pattern modules from data modules.
pub fn generate_qr_matrix(data: &str, ec_level: EcLevel) -> Result<QrMatrix, QrCoreError> {
    if data.is_empty() {
        return Err(QrCoreError::QrGeneration("Input data cannot be empty".into()));
    }

    let code = QrCode::with_error_correction_level(data.as_bytes(), ec_level.into())
        .map_err(|e| QrCoreError::QrGeneration(e.to_string()))?;

    let size = code.width();
    let colors = code.into_colors();
    let mut modules = Vec::with_capacity(size * size);
    let mut finder_mask = Vec::with_capacity(size * size);

    for row in 0..size {
        for col in 0..size {
            let idx = row * size + col;
            let is_dark = matches!(colors[idx], Color::Dark);
            modules.push(u8::from(is_dark));
            finder_mask.push(u8::from(is_finder_module(row, col, size)));
        }
    }

    Ok(QrMatrix {
        size,
        modules,
        finder_mask,
        ec_level,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_valid_matrix() {
        let matrix = generate_qr_matrix("https://qr-doodle.com", EcLevel::H).unwrap();
        assert!(matrix.size >= 21);
        assert_eq!(matrix.modules.len(), matrix.size * matrix.size);
        assert_eq!(matrix.finder_mask.len(), matrix.size * matrix.size);
        // Top-left corner of finder pattern is always dark
        assert_eq!(matrix.modules[0], 1);
        assert_eq!(matrix.finder_mask[0], 1);
    }

    #[test]
    fn rejects_empty_input() {
        assert!(generate_qr_matrix("", EcLevel::M).is_err());
    }
}
