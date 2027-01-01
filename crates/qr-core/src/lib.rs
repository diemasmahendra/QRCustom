pub mod art;
pub mod color;
pub mod qr;
pub mod qris;
pub mod render;

use thiserror::Error;

#[derive(Debug, Error)]
pub enum QrCoreError {
    #[error("QR generation failed: {0}")]
    QrGeneration(String),

    #[error("Invalid QRIS payload: {0}")]
    InvalidQris(String),

    #[error("Invalid color format: {0}")]
    InvalidColor(String),
}
