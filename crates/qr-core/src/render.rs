use crate::art::{generate_art_qr, ArtQr};
use crate::qr::EcLevel;
use crate::QrCoreError;
use serde::{Deserialize, Serialize};
use std::fmt::Write;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum RenderModuleStyle {
    #[default]
    Doodle,
    Marker,
    Icons,
    Emote,
    Dots,
    Classic,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum DoodleDensity {
    Few,
    #[default]
    Some,
    Lots,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum HandFont {
    #[default]
    Marker,
    Loop,
    Round,
    Tall,
    Pop,
    Slab,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum EyeOuterStyle {
    #[default]
    Rounded,
    Square,
    Circle,
    Leaf,
    Drop,
    Flower,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum EyeInnerStyle {
    #[default]
    Rounded,
    Square,
    Circle,
    Diamond,
    Star,
    Heart,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum FrameStyle {
    #[default]
    None,
    Bottom,
    Top,
    Balloon,
    Ribbon,
    Phone,
}

#[derive(Debug, Clone, Serialize)]
pub struct StylePresetInfo {
    pub id: &'static str,
    pub name: &'static str,
    pub style: RenderModuleStyle,
    pub ink: &'static str,
    pub paper: &'static str,
    pub character_id: Option<&'static str>,
    pub doodles: bool,
    pub default_hand_text: Option<&'static str>,
}

pub const API_STYLE_PRESETS: &[StylePresetInfo] = &[
    StylePresetInfo { id: "kawaii", name: "Kawaii", style: RenderModuleStyle::Doodle, ink: "#3b1f47", paper: "#ffe4ec", character_id: Some("momo"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "minimal", name: "Minimal", style: RenderModuleStyle::Classic, ink: "#211933", paper: "#ffffff", character_id: None, doodles: false, default_hand_text: None },
    StylePresetInfo { id: "pastel", name: "Pastel", style: RenderModuleStyle::Doodle, ink: "#1c3f35", paper: "#dff7ec", character_id: Some("kelinci"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "sketchbook", name: "Sketchbook", style: RenderModuleStyle::Doodle, ink: "#211933", paper: "#fff4d6", character_id: Some("hana"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "romantic", name: "Romantic", style: RenderModuleStyle::Doodle, ink: "#7a1d3a", paper: "#ffe4ec", character_id: Some("hana"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "midnight", name: "Midnight", style: RenderModuleStyle::Doodle, ink: "#1b2559", paper: "#e8edff", character_id: Some("bulan"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "emoji-party", name: "Emoji Party", style: RenderModuleStyle::Emote, ink: "#3a2a14", paper: "#fff7dc", character_id: Some("sora"), doodles: true, default_hand_text: Some("SCAN ME!") },
    StylePresetInfo { id: "kafe", name: "Kafe", style: RenderModuleStyle::Dots, ink: "#4a2c17", paper: "#fbf3e8", character_id: Some("eskopi"), doodles: true, default_hand_text: Some("NGOPI DULU") },
    StylePresetInfo { id: "nusantara", name: "Nusantara", style: RenderModuleStyle::Doodle, ink: "#7c2d12", paper: "#fff4ec", character_id: Some("komodo"), doodles: true, default_hand_text: Some("HALO INDONESIA!") },
    StylePresetInfo { id: "ocean", name: "Ocean", style: RenderModuleStyle::Dots, ink: "#0c3c5e", paper: "#eef9ff", character_id: Some("paus"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "forest", name: "Forest", style: RenderModuleStyle::Doodle, ink: "#14412a", paper: "#f3faef", character_id: Some("rubah"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "spooky", name: "Spooky", style: RenderModuleStyle::Doodle, ink: "#2e1065", paper: "#f5f0ff", character_id: Some("hantu"), doodles: true, default_hand_text: Some("BOO! SCAN ME") },
    StylePresetInfo { id: "fruity", name: "Fruity", style: RenderModuleStyle::Emote, ink: "#5f1020", paper: "#fff5f5", character_id: Some("stroberi"), doodles: true, default_hand_text: None },
    StylePresetInfo { id: "gamer", name: "Gamer", style: RenderModuleStyle::Icons, ink: "#064e3b", paper: "#e0f7ef", character_id: Some("gamepad"), doodles: true, default_hand_text: Some("PLAYER ONE") },
];

pub fn find_style_preset(id: &str) -> Option<&'static StylePresetInfo> {
    let key = id.trim().to_ascii_lowercase();
    API_STYLE_PRESETS.iter().find(|p| p.id == key)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RenderOptions {
    #[serde(default = "default_ink")]
    pub ink: String,
    #[serde(default)]
    pub ink2: Option<String>,
    #[serde(default = "default_paper")]
    pub paper: String,
    #[serde(default)]
    pub frame_style: FrameStyle,
    #[serde(default)]
    pub frame_text: Option<String>,
    #[serde(default)]
    pub eye_outer: EyeOuterStyle,
    #[serde(default)]
    pub eye_inner: EyeInnerStyle,
    #[serde(default)]
    pub style: RenderModuleStyle,
    #[serde(default = "default_true")]
    pub doodles: bool,
    #[serde(default = "default_seed")]
    pub seed: u32,
    #[serde(default = "default_size")]
    pub size: u32,
    #[serde(default)]
    pub ec_level: EcLevel,
    #[serde(default)]
    pub hand_text: Option<String>,
    #[serde(default)]
    pub hand_font: HandFont,
    #[serde(default)]
    pub doodle_density: DoodleDensity,
    #[serde(default)]
    pub character_id: Option<String>,
    #[serde(default = "default_char_size")]
    pub char_size: f64,
    #[serde(default)]
    pub char_x: f64,
    #[serde(default)]
    pub char_y: f64,
    #[serde(skip)]
    pub character_data_uri: Option<String>,
}

fn default_char_size() -> f64 {
    100.0
}

fn default_ink() -> String {
    "#1b1920".to_string()
}

fn default_paper() -> String {
    "#ffffff".to_string()
}

fn default_true() -> bool {
    true
}

fn default_seed() -> u32 {
    42
}

fn default_size() -> u32 {
    720
}

impl Default for RenderOptions {
    fn default() -> Self {
        Self {
            ink: default_ink(),
            ink2: None,
            paper: default_paper(),
            frame_style: FrameStyle::None,
            frame_text: None,
            eye_outer: EyeOuterStyle::Rounded,
            eye_inner: EyeInnerStyle::Rounded,
            style: RenderModuleStyle::default(),
            doodles: true,
            seed: default_seed(),
            size: default_size(),
            ec_level: EcLevel::Q,
            hand_text: None,
            hand_font: HandFont::Marker,
            doodle_density: DoodleDensity::Some,
            character_id: None,
            char_size: 100.0,
            char_x: 0.0,
            char_y: 0.0,
            character_data_uri: None,
        }
    }
}

fn sanitize_hex(hex: &str, fallback: &str) -> String {
    let trimmed = hex.trim();
    let valid = trimmed.starts_with('#')
        && (trimmed.len() == 4 || trimmed.len() == 7 || trimmed.len() == 9)
        && trimmed[1..].chars().all(|c| c.is_ascii_hexdigit());
    if valid {
        trimmed.to_string()
    } else {
        fallback.to_string()
    }
}

fn ec_to_u8(ec: EcLevel) -> u8 {
    match ec {
        EcLevel::L => 1,
        EcLevel::M => 2,
        EcLevel::Q => 3,
        EcLevel::H => 4,
    }
}

fn hash2d(x: usize, y: usize, seed: u32) -> u32 {
    let mut h = seed ^ (x as u32).wrapping_mul(374761393) ^ (y as u32).wrapping_mul(668265263);
    h = (h ^ (h >> 13)).wrapping_mul(1274126177);
    h ^ (h >> 16)
}

fn is_in_finder(x: usize, y: usize, n: usize) -> bool {
    (x < 7 && y < 7) || (x >= n.saturating_sub(7) && y < 7) || (x < 7 && y >= n.saturating_sub(7))
}

fn draw_finder_svg(
    out: &mut String,
    fx: f64,
    fy: f64,
    ink: &str,
    paper: &str,
    classic: bool,
    eye_outer: EyeOuterStyle,
    eye_inner: EyeInnerStyle,
) {
    let outer = if classic { EyeOuterStyle::Square } else { eye_outer };
    let inner = if classic { EyeInnerStyle::Square } else { eye_inner };

    match outer {
        EyeOuterStyle::Square => {
            let _ = writeln!(out, r#"<rect x="{fx:.2}" y="{fy:.2}" width="7" height="7" fill="{ink}"/>"#);
            let _ = writeln!(out, r#"<rect x="{:.2}" y="{:.2}" width="5" height="5" fill="{paper}"/>"#, fx + 1.0, fy + 1.0);
        }
        EyeOuterStyle::Circle => {
            let cx = fx + 3.5;
            let cy = fy + 3.5;
            let _ = writeln!(out, r#"<circle cx="{cx:.2}" cy="{cy:.2}" r="3.5" fill="{ink}"/>"#);
            let _ = writeln!(out, r#"<circle cx="{cx:.2}" cy="{cy:.2}" r="2.5" fill="{paper}"/>"#);
        }
        EyeOuterStyle::Leaf => {
            let _ = writeln!(out, r#"<path d="M {:.2} {fy:.2} H {:.2} V {:.2} Q {:.2} {:.2} {:.2} {:.2} H {fx:.2} V {:.2} Q {fx:.2} {fy:.2} {:.2} {fy:.2} Z" fill="{ink}"/>"#, fx + 1.55, fx + 7.0, fy + 5.45, fx + 7.0, fy + 7.0, fx + 5.45, fy + 7.0, fy + 1.55, fx + 1.55);
            let _ = writeln!(out, r#"<path d="M {:.2} {:.2} H {:.2} V {:.2} Q {:.2} {:.2} {:.2} {:.2} H {:.2} V {:.2} Q {:.2} {:.2} {:.2} {:.2} Z" fill="{paper}"/>"#, fx + 2.1, fy + 1.0, fx + 6.0, fy + 4.9, fx + 6.0, fy + 6.0, fx + 4.9, fy + 6.0, fx + 1.0, fy + 2.1, fx + 1.0, fy + 1.0, fx + 2.1, fy + 1.0);
        }
        EyeOuterStyle::Drop => {
            let _ = writeln!(out, r#"<path d="M {:.2} {fy:.2} H {:.2} Q {:.2} {fy:.2} {:.2} {:.2} V {:.2} H {:.2} Q {fx:.2} {:.2} {fx:.2} {:.2} V {:.2} Q {fx:.2} {fy:.2} {:.2} {fy:.2} Z" fill="{ink}"/>"#, fx + 2.8, fx + 4.2, fx + 7.0, fx + 7.0, fy + 2.8, fy + 7.0, fx + 2.8, fy + 7.0, fy + 4.2, fy + 2.8, fx + 2.8);
            let _ = writeln!(out, r#"<rect x="{:.2}" y="{:.2}" width="5" height="5" rx="1.4" fill="{paper}"/>"#, fx + 1.0, fy + 1.0);
        }
        EyeOuterStyle::Flower => {
            let _ = writeln!(out, r#"<rect x="{fx:.2}" y="{fy:.2}" width="7" height="7" rx="2.4" fill="{ink}"/>"#);
            let _ = writeln!(out, r#"<rect x="{:.2}" y="{:.2}" width="5" height="5" rx="1.6" fill="{paper}"/>"#, fx + 1.0, fy + 1.0);
        }
        EyeOuterStyle::Rounded => {
            let _ = writeln!(out, r#"<rect x="{fx:.2}" y="{fy:.2}" width="7" height="7" rx="1.65" fill="{ink}"/>"#);
            let _ = writeln!(out, r#"<rect x="{:.2}" y="{:.2}" width="5" height="5" rx="1.05" fill="{paper}"/>"#, fx + 1.0, fy + 1.0);
        }
    }

    let ix = fx + 2.0;
    let iy = fy + 2.0;
    let cx = fx + 3.5;
    let cy = fy + 3.5;
    match inner {
        EyeInnerStyle::Square => {
            let _ = writeln!(out, r#"<rect x="{ix:.2}" y="{iy:.2}" width="3" height="3" fill="{ink}"/>"#);
        }
        EyeInnerStyle::Circle => {
            let _ = writeln!(out, r#"<circle cx="{cx:.2}" cy="{cy:.2}" r="1.5" fill="{ink}"/>"#);
        }
        EyeInnerStyle::Diamond => {
            let _ = writeln!(out, r#"<polygon points="{cx:.2},{:.2} {:.2},{cy:.2} {cx:.2},{:.2} {:.2},{cy:.2}" fill="{ink}"/>"#, iy - 0.1, ix + 3.1, iy + 3.1, ix - 0.1);
        }
        EyeInnerStyle::Star => {
            let mut pts = String::new();
            for i in 0..10 {
                let ang = -std::f64::consts::FRAC_PI_2 + (i as f64) * std::f64::consts::PI / 5.0;
                let r = if i % 2 == 0 { 1.88 } else { 1.48 };
                let _ = write!(pts, "{:.2},{:.2} ", cx + ang.cos() * r, cy + ang.sin() * r);
            }
            let _ = writeln!(out, r#"<polygon points="{pts}" fill="{ink}"/>"#);
        }
        EyeInnerStyle::Heart => {
            let _ = writeln!(out, r#"<path d="M {cx:.2} {:.2} C {:.2} {:.2}, {:.2} {:.2}, {cx:.2} {:.2} C {:.2} {:.2}, {:.2} {:.2}, {cx:.2} {:.2} Z" fill="{ink}"/>"#, cy + 1.75, cx - 2.84, cy + 1.12, cx - 2.06, cy - 1.80, cy - 0.95, cx + 2.06, cy - 1.80, cx + 2.84, cy + 1.12, cy + 1.75);
        }
        EyeInnerStyle::Rounded => {
            let _ = writeln!(out, r#"<rect x="{ix:.2}" y="{iy:.2}" width="3" height="3" rx="0.72" fill="{ink}"/>"#);
        }
    }
}

fn draw_outer_frame_svg(out: &mut String, total: f64, frame: FrameStyle, label: Option<&str>, ink: &str, paper: &str) {
    if frame == FrameStyle::None {
        return;
    }
    let pad = total * 0.024;
    let bw = (total * 0.012).max(0.42);
    let r = total * 0.036;
    let text = label.map(str::trim).filter(|s| !s.is_empty()).unwrap_or("SCAN ME");
    let _ = writeln!(
        out,
        r#"<rect x="{pad:.2}" y="{pad:.2}" width="{:.2}" height="{:.2}" rx="{r:.2}" fill="none" stroke="{ink}" stroke-width="{bw:.2}"/>"#,
        total - pad * 2.0,
        total - pad * 2.0
    );
    let bar_h = total * 0.082;
    let text_w = (text.chars().count() as f64 * (bar_h * 0.48) + total * 0.08).clamp(total * 0.30, total * 0.64);
    let pill_x = (total - text_w) * 0.5;
    let pill_y = match frame {
        FrameStyle::Top => pad * 0.4,
        _ => total - pad - bar_h * 0.66,
    };
    let _ = writeln!(
        out,
        r#"<rect x="{pill_x:.2}" y="{pill_y:.2}" width="{text_w:.2}" height="{bar_h:.2}" rx="{:.2}" fill="{ink}"/>"#,
        r * 0.65
    );
    draw_inline_hand_text_svg(out, text, HandFont::Slab, pill_x + 0.4, pill_y + 0.25, text_w - 0.8, bar_h - 0.5, paper, ink);
}

/// Vector stroke segments in a normalized 4x6 cell (x: 0..4, y: 0..6) for fontless SVG/PNG captions.
fn glyph_strokes(ch: char) -> &'static [&'static [(f64, f64)]] {
    match ch.to_ascii_uppercase() {
        'A' => &[&[(0.0, 6.0), (2.0, 0.0), (4.0, 6.0)], &[(0.7, 3.8), (3.3, 3.8)]],
        'B' => &[&[(0.0, 6.0), (0.0, 0.0), (2.8, 0.0), (3.6, 1.0), (3.6, 2.0), (2.6, 2.8), (0.0, 2.8)], &[(2.6, 2.8), (3.8, 3.7), (3.8, 5.0), (2.8, 6.0), (0.0, 6.0)]],
        'C' => &[&[(3.8, 1.0), (2.8, 0.0), (1.0, 0.0), (0.0, 1.2), (0.0, 4.8), (1.0, 6.0), (2.8, 6.0), (3.8, 5.0)]],
        'D' => &[&[(0.0, 0.0), (0.0, 6.0), (2.5, 6.0), (3.8, 4.5), (3.8, 1.5), (2.5, 0.0), (0.0, 0.0)]],
        'E' => &[&[(3.8, 0.0), (0.0, 0.0), (0.0, 6.0), (3.8, 6.0)], &[(0.0, 2.9), (3.0, 2.9)]],
        'F' => &[&[(3.8, 0.0), (0.0, 0.0), (0.0, 6.0)], &[(0.0, 2.9), (3.0, 2.9)]],
        'G' => &[&[(3.8, 1.0), (2.8, 0.0), (1.0, 0.0), (0.0, 1.2), (0.0, 4.8), (1.0, 6.0), (3.0, 6.0), (3.8, 4.8), (3.8, 3.2), (2.2, 3.2)]],
        'H' => &[&[(0.0, 0.0), (0.0, 6.0)], &[(3.8, 0.0), (3.8, 6.0)], &[(0.0, 3.0), (3.8, 3.0)]],
        'I' => &[&[(0.8, 0.0), (3.2, 0.0)], &[(2.0, 0.0), (2.0, 6.0)], &[(0.8, 6.0), (3.2, 6.0)]],
        'J' => &[&[(3.4, 0.0), (3.4, 4.6), (2.4, 6.0), (1.0, 6.0), (0.2, 4.8)]],
        'K' => &[&[(0.0, 0.0), (0.0, 6.0)], &[(3.6, 0.0), (0.2, 3.2), (3.8, 6.0)]],
        'L' => &[&[(0.2, 0.0), (0.2, 6.0), (3.8, 6.0)]],
        'M' => &[&[(0.0, 6.0), (0.0, 0.0), (2.0, 3.2), (4.0, 0.0), (4.0, 6.0)]],
        'N' => &[&[(0.0, 6.0), (0.0, 0.0), (3.8, 6.0), (3.8, 0.0)]],
        'O' => &[&[(1.2, 0.0), (2.8, 0.0), (3.8, 1.2), (3.8, 4.8), (2.8, 6.0), (1.2, 6.0), (0.2, 4.8), (0.2, 1.2), (1.2, 0.0)]],
        'P' => &[&[(0.0, 6.0), (0.0, 0.0), (2.8, 0.0), (3.8, 1.0), (3.8, 2.2), (2.8, 3.2), (0.0, 3.2)]],
        'Q' => &[&[(1.2, 0.0), (2.8, 0.0), (3.8, 1.2), (3.8, 4.8), (2.8, 6.0), (1.2, 6.0), (0.2, 4.8), (0.2, 1.2), (1.2, 0.0)], &[(2.4, 4.4), (4.0, 6.2)]],
        'R' => &[&[(0.0, 6.0), (0.0, 0.0), (2.8, 0.0), (3.8, 1.0), (3.8, 2.1), (2.8, 3.0), (0.0, 3.0)], &[(2.0, 3.0), (3.8, 6.0)]],
        'S' => &[&[(3.6, 0.9), (2.8, 0.0), (1.0, 0.0), (0.2, 0.9), (0.2, 2.1), (3.6, 3.7), (3.6, 5.0), (2.6, 6.0), (0.9, 6.0), (0.1, 5.0)]],
        'T' => &[&[(0.0, 0.0), (4.0, 0.0)], &[(2.0, 0.0), (2.0, 6.0)]],
        'U' => &[&[(0.2, 0.0), (0.2, 4.8), (1.2, 6.0), (2.8, 6.0), (3.8, 4.8), (3.8, 0.0)]],
        'V' => &[&[(0.0, 0.0), (2.0, 6.0), (4.0, 0.0)]],
        'W' => &[&[(0.0, 0.0), (1.0, 6.0), (2.0, 2.6), (3.0, 6.0), (4.0, 0.0)]],
        'X' => &[&[(0.0, 0.0), (3.8, 6.0)], &[(3.8, 0.0), (0.0, 6.0)]],
        'Y' => &[&[(0.0, 0.0), (2.0, 3.0), (4.0, 0.0)], &[(2.0, 3.0), (2.0, 6.0)]],
        'Z' => &[&[(0.0, 0.0), (3.8, 0.0), (0.0, 6.0), (3.8, 6.0)]],
        '0' => &[&[(1.2, 0.0), (2.8, 0.0), (3.8, 1.2), (3.8, 4.8), (2.8, 6.0), (1.2, 6.0), (0.2, 4.8), (0.2, 1.2), (1.2, 0.0)], &[(0.8, 4.8), (3.2, 1.2)]],
        '1' => &[&[(1.0, 1.2), (2.2, 0.0), (2.2, 6.0)], &[(1.0, 6.0), (3.4, 6.0)]],
        '2' => &[&[(0.2, 1.2), (1.2, 0.0), (2.8, 0.0), (3.8, 1.2), (3.8, 2.2), (0.2, 6.0), (3.8, 6.0)]],
        '3' => &[&[(0.2, 0.8), (1.2, 0.0), (2.8, 0.0), (3.8, 1.1), (3.8, 2.1), (2.4, 2.9), (1.4, 2.9)], &[(2.4, 2.9), (3.8, 3.8), (3.8, 4.9), (2.8, 6.0), (1.2, 6.0), (0.2, 5.1)]],
        '4' => &[&[(3.0, 6.0), (3.0, 0.0), (0.0, 4.0), (3.8, 4.0)]],
        '5' => &[&[(3.6, 0.0), (0.4, 0.0), (0.2, 2.6), (2.8, 2.6), (3.8, 3.6), (3.8, 5.0), (2.8, 6.0), (0.8, 6.0), (0.2, 5.2)]],
        '6' => &[&[(3.4, 0.6), (2.4, 0.0), (1.2, 0.0), (0.2, 1.4), (0.2, 4.8), (1.2, 6.0), (2.8, 6.0), (3.8, 4.8), (3.8, 3.6), (2.8, 2.8), (0.2, 2.8)]],
        '7' => &[&[(0.0, 0.0), (3.8, 0.0), (1.4, 6.0)]],
        '8' => &[&[(1.2, 2.8), (0.3, 2.0), (0.3, 0.9), (1.2, 0.0), (2.8, 0.0), (3.7, 0.9), (3.7, 2.0), (2.8, 2.8), (1.2, 2.8), (0.2, 3.8), (0.2, 5.0), (1.2, 6.0), (2.8, 6.0), (3.8, 5.0), (3.8, 3.8), (2.8, 2.8)]],
        '9' => &[&[(3.8, 3.2), (1.2, 3.2), (0.2, 2.2), (0.2, 1.0), (1.2, 0.0), (2.8, 0.0), (3.8, 1.2), (3.8, 4.8), (2.8, 6.0), (1.0, 6.0)]],
        '!' => &[&[(2.0, 0.0), (2.0, 3.8)], &[(2.0, 5.4), (2.0, 5.8)]],
        '?' => &[&[(0.4, 1.2), (1.2, 0.0), (2.8, 0.0), (3.6, 1.0), (3.6, 2.1), (2.0, 3.2), (2.0, 4.0)], &[(2.0, 5.4), (2.0, 5.8)]],
        '.' => &[&[(1.8, 5.5), (2.2, 5.5)]],
        ',' => &[&[(2.2, 5.2), (1.5, 6.4)]],
        ':' => &[&[(2.0, 1.8), (2.0, 2.2)], &[(2.0, 4.8), (2.0, 5.2)]],
        '-' => &[&[(0.6, 3.0), (3.4, 3.0)]],
        '+' => &[&[(0.6, 3.0), (3.4, 3.0)], &[(2.0, 1.6), (2.0, 4.4)]],
        '/' => &[&[(0.4, 5.8), (3.6, 0.2)]],
        '@' => &[&[(3.0, 3.4), (2.8, 2.0), (1.4, 2.0), (1.2, 3.6), (2.6, 3.8), (3.6, 3.2), (3.8, 1.2), (2.4, 0.2), (0.8, 0.8), (0.2, 2.8), (0.8, 5.0), (2.8, 5.6)]],
        _ => &[],
    }
}

fn draw_inline_hand_text_svg(
    out: &mut String,
    text: &str,
    font: HandFont,
    bx: f64,
    by: f64,
    bw: f64,
    bh: f64,
    ink: &str,
    paper: &str,
) {
    let clean: String = text.trim().chars().take(20).collect();
    if clean.is_empty() {
        return;
    }
    let char_count = clean.chars().count() as f64;
    let pad_x = 0.7;
    let pad_y = 0.45;
    let avail_w = (bw - pad_x * 2.0).max(2.0);
    let avail_h = (bh - pad_y * 2.0).max(1.5);
    let (x_scale_mult, slant, weight_mult) = match font {
        HandFont::Marker => (1.0, 0.08, 1.25),
        HandFont::Loop => (1.02, 0.22, 0.95),
        HandFont::Round => (1.05, 0.02, 1.12),
        HandFont::Tall => (0.82, 0.04, 1.05),
        HandFont::Pop => (1.08, 0.06, 1.38),
        HandFont::Slab => (1.04, 0.0, 1.20),
    };
    let scale = (avail_w / (char_count * 5.1 * x_scale_mult))
        .min(avail_h / 6.2)
        .clamp(0.18, 0.62);
    let adv = 5.1 * scale * x_scale_mult;
    let text_w = char_count * adv - 1.1 * scale;
    let text_h = 6.0 * scale;
    let start_x = bx + (bw - text_w) * 0.5;
    let start_y = by + (bh - text_h) * 0.5;

    // Clean paper-colored rounded halo so handwritten marker text pops cleanly inside QR
    let _ = writeln!(
        out,
        r#"<rect x="{bx:.2}" y="{by:.2}" width="{bw:.2}" height="{bh:.2}" rx="1.1" fill="{paper}" stroke="{paper}" stroke-width="0.4"/>"#
    );

    let mut d = String::new();
    for (idx, ch) in clean.chars().enumerate() {
        let ox = start_x + idx as f64 * adv;
        let tilt = if idx % 2 == 0 { -0.10 } else { 0.08 };
        for stroke in glyph_strokes(ch) {
            for (si, &(gx, gy)) in stroke.iter().enumerate() {
                let px = ox + gx * scale * x_scale_mult + (3.0 - gy) * scale * slant;
                let py = start_y + gy * scale + tilt * scale;
                let cmd = if si == 0 { 'M' } else { 'L' };
                let _ = write!(d, "{cmd}{px:.2} {py:.2} ");
            }
        }
    }
    if !d.is_empty() {
        let sw = (1.12 * scale * weight_mult).max(0.26);
        let _ = writeln!(
            out,
            r#"<path d="{d}" fill="none" stroke="{ink}" stroke-width="{sw:.2}" stroke-linecap="round" stroke-linejoin="round"/>"#
        );
    }
}

fn boxes_overlap(a: (f64, f64, f64, f64), b: (f64, f64, f64, f64), pad: f64) -> bool {
    a.0 < b.0 + b.2 + pad && a.0 + a.2 + pad > b.0 && a.1 < b.1 + b.3 + pad && a.1 + a.3 + pad > b.1
}

/// Checks that erasing modules inside `char_box` and `hand_box` stays strictly within
/// Reed-Solomon `block_budget` (with a 2-codeword safety margin) for every block.
fn fits_ec_budget(
    art: &ArtQr,
    char_box: Option<(f64, f64, f64, f64)>,
    hand_box: Option<(f64, f64, f64, f64)>,
) -> bool {
    let n = art.size;
    let num_blocks = art.block_budget.len();
    let mut err_cws: Vec<std::collections::HashSet<i32>> = vec![Default::default(); num_blocks];

    let boxes = [char_box, hand_box];
    for b_opt in boxes.iter().flatten() {
        let &(bx, by, bw, bh) = b_opt;
        let x0 = (bx - 0.25).floor().max(0.0) as usize;
        let y0 = (by - 0.25).floor().max(0.0) as usize;
        let x1 = (bx + bw + 0.25).ceil().min(n as f64) as usize;
        let y1 = (by + bh + 0.25).ceil().min(n as f64) as usize;
        for y in y0..y1 {
            for x in x0..x1 {
                let idx = y * n + x;
                if is_in_finder(x, y, n) || art.function_mask[idx] != 0 {
                    return false;
                }
                let cw = art.codeword_map[idx];
                if cw >= 0 {
                    let blk = art.codeword_block[cw as usize] as usize;
                    if blk < num_blocks {
                        err_cws[blk].insert(cw);
                    }
                }
            }
        }
    }

    for blk in 0..num_blocks {
        let safe_budget = art.block_budget[blk].saturating_sub(2) as usize;
        if err_cws[blk].len() > safe_budget {
            return false;
        }
    }
    true
}

/// Finds a safe non-overlapping box inside the QR code for handwritten text.
fn compute_hand_box(
    art: &ArtQr,
    text: &str,
    char_box: Option<(f64, f64, f64, f64)>,
) -> Option<(f64, f64, f64, f64)> {
    let n = art.size as f64;
    let len = text.trim().chars().take(20).count().max(3) as f64;
    let desired_w = (len * 1.35 + 1.4).min(n * 0.54).max(5.5);
    let desired_h = (desired_w / (len * 0.85)).clamp(2.3, 4.2);

    let anchors = [
        (n * 0.50, n * 0.42),
        (n * 0.50, n * 0.30),
        (n * 0.50, n * 0.54),
        (n * 0.50, n * 0.22),
        (n * 0.36, n * 0.40),
        (n * 0.64, n * 0.40),
    ];

    for scale in [1.0, 0.82, 0.68] {
        let w = (desired_w * scale).max(4.8);
        let h = (desired_h * scale).max(2.1);
        for &(cx, cy) in &anchors {
            let bx = (cx - w * 0.5).max(8.2).min(n - w - 8.2);
            let by = (cy - h * 0.5).max(1.2).min(n - h - 1.2);
            let cand = (bx, by, w, h);
            if let Some(cb) = char_box {
                if boxes_overlap(cand, cb, 0.5) {
                    continue;
                }
            }
            if !box_hits_function_mask(art, bx, by, w, h) && fits_ec_budget(art, char_box, Some(cand)) {
                return Some(cand);
            }
        }
    }
    None
}

fn box_hits_function_mask(art: &ArtQr, bx: f64, by: f64, bw: f64, bh: f64) -> bool {
    let n = art.size;
    let x0 = (bx - 0.35).floor().max(0.0) as usize;
    let y0 = (by - 0.35).floor().max(0.0) as usize;
    let x1 = (bx + bw + 0.35).ceil().min(n as f64) as usize;
    let y1 = (by + bh + 0.35).ceil().min(n as f64) as usize;
    for y in y0..y1 {
        for x in x0..x1 {
            if is_in_finder(x, y, n) || art.function_mask[y * n + x] != 0 {
                return true;
            }
        }
    }
    false
}

/// Adaptive non-overlapping character sticker placement matching QRmaker's web studio.
fn compute_char_box(art: &ArtQr, opts: &RenderOptions) -> Option<(f64, f64, f64, f64)> {
    let n = art.size as f64;
    let size_mult = (opts.char_size.clamp(50.0, 145.0)) / 100.0;
    let desired = (n * 0.40 * size_mult).min(n * 0.45).max(5.2);
    let min_side = (n * 0.16).max(4.5);

    if opts.char_x.abs() > 0.5 || opts.char_y.abs() > 0.5 {
        let x = ((n - desired) * 0.5 + (opts.char_x.clamp(-100.0, 100.0) / 100.0) * (n * 0.45))
            .max(0.5)
            .min(n - desired - 0.5);
        let y = (n - 0.5 - desired + (opts.char_y.clamp(-100.0, 100.0) / 100.0) * (n * 0.45))
            .max(0.5)
            .min(n - desired - 0.5);
        return Some((x, y, desired, desired));
    }

    let candidates = [
        (n * 0.50, n - 0.5),
        (n * 0.50, n * 0.84),
        (n * 0.50, n * 0.72),
        (n * 0.34, n - 0.5),
        (n * 0.66, n - 0.5),
        (n * 0.34, n * 0.78),
        (n * 0.66, n * 0.78),
    ];

    let mut best: Option<(f64, f64, f64, f64)> = None;
    let mut best_score = -1.0_f64;

    for &(cx, bottom_y) in &candidates {
        let mut lo = min_side;
        let mut hi = desired;
        let mut fit = 0.0_f64;
        for _ in 0..10 {
            let mid = (lo + hi) * 0.5;
            let x = (cx - mid * 0.5).max(0.5).min(n - mid - 0.5);
            let y = (bottom_y - mid).max(8.2).min(n - mid - 0.4);
            if !box_hits_function_mask(art, x, y, mid, mid) && fits_ec_budget(art, Some((x, y, mid, mid)), None) {
                fit = mid;
                lo = mid;
            } else {
                hi = mid;
            }
        }
        if fit > 0.0 {
            let center_bonus = 1.0 - ((cx - n * 0.5).abs() / n) * 0.15;
            let score = fit * center_bonus;
            if score > best_score {
                best_score = score;
                let x = (cx - fit * 0.5).max(0.5).min(n - fit - 0.5);
                let y = (bottom_y - fit).max(8.2).min(n - fit - 0.4);
                best = Some((x, y, fit, fit));
            }
        }
    }
    best
}

/// Renders a scannable, styled QR code SVG using `generate_art_qr`.
pub fn render_art_qr_svg(
    data: &str,
    opts: &RenderOptions,
) -> Result<(String, ArtQr), QrCoreError> {
    let art = generate_art_qr(data, ec_to_u8(opts.ec_level))?;
    let n = art.size;
    let quiet = if opts.frame_style == FrameStyle::None { 4usize } else { 7usize };
    let total = (n + quiet * 2) as f64;
    let caption = opts.hand_text.as_deref().map(str::trim).filter(|s| !s.is_empty());
    // When both character and hand_text are requested on a short QR, reserve ~45% EC budget for character
    let has_both = opts.character_data_uri.is_some() && caption.is_some();
    let mut char_opts = opts.clone();
    if has_both && n <= 33 && char_opts.char_size > 80.0 {
        char_opts.char_size = 76.0;
    }
    let char_box = if char_opts.character_data_uri.is_some() {
        compute_char_box(&art, &char_opts)
    } else {
        None
    };
    let hand_box = caption.and_then(|t| compute_hand_box(&art, t, char_box));

    let px_w = opts.size.clamp(200, 2048);

    let ink = sanitize_hex(&opts.ink, "#1b1920");
    let ink2 = opts.ink2.as_deref().map(|h| sanitize_hex(h, &ink));
    let paper = sanitize_hex(&opts.paper, "#ffffff");

    let mut out = String::with_capacity(16384);
    let _ = writeln!(
        out,
        r##"<svg xmlns="http://www.w3.org/2000/svg" width="{px_w}" height="{px_w}" viewBox="0 0 {total:.1} {total:.1}" shape-rendering="geometricPrecision">"##
    );
    if let Some(ref g2) = ink2 {
        let _ = writeln!(
            out,
            r#"<defs><linearGradient id="qrGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="{total:.1}" y2="{total:.1}"><stop offset="0%" stop-color="{ink}"/><stop offset="100%" stop-color="{g2}"/></linearGradient></defs>"#
        );
    }
    let mod_ink: String = if ink2.is_some() {
        "url(#qrGrad)".to_string()
    } else {
        ink.clone()
    };
    let _ = writeln!(
        out,
        r#"<rect x="0" y="0" width="{total:.1}" height="{total:.1}" fill="{paper}"/>"#
    );

    let classic = opts.style == RenderModuleStyle::Classic;
    let q = quiet as f64;

    // 3 Finder patterns
    draw_finder_svg(&mut out, q, q, &ink, &paper, classic, opts.eye_outer, opts.eye_inner);
    draw_finder_svg(&mut out, q + (n - 7) as f64, q, &ink, &paper, classic, opts.eye_outer, opts.eye_inner);
    draw_finder_svg(&mut out, q, q + (n - 7) as f64, &ink, &paper, classic, opts.eye_outer, opts.eye_inner);
    let ink = mod_ink;

    // Data & other modules
    for y in 0..n {
        for x in 0..n {
            if is_in_finder(x, y, n) {
                continue;
            }
            if let Some((bx, by, bw, bh)) = char_box {
                let fx = x as f64 + 0.5;
                let fy = y as f64 + 0.5;
                if fx >= bx - 0.25 && fx <= bx + bw + 0.25 && fy >= by - 0.25 && fy <= by + bh + 0.25 {
                    continue;
                }
            }
            if let Some((hx, hy, hw, hh)) = hand_box {
                let fx = x as f64 + 0.5;
                let fy = y as f64 + 0.5;
                if fx >= hx - 0.2 && fx <= hx + hw + 0.2 && fy >= hy - 0.2 && fy <= hy + hh + 0.2 {
                    continue;
                }
            }
            let idx = y * n + x;
            let dark = art.modules[idx] != 0;
            let cx = q + x as f64 + 0.5;
            let cy = q + y as f64 + 0.5;
            let h = hash2d(x, y, opts.seed);

            if !dark {
                // Playful colorful outlined doodles in safe empty pockets (matching web studio)
                let density_mod = match opts.doodle_density {
                    DoodleDensity::Few => 23,
                    DoodleDensity::Some => 11,
                    DoodleDensity::Lots => 5,
                };
                if opts.doodles && !classic && art.function_mask[idx] == 0 {
                    let is_empty_nbr = x + 1 < n
                        && y + 1 < n
                        && !is_in_finder(x + 1, y + 1, n)
                        && art.modules[y * n + x + 1] == 0
                        && art.modules[(y + 1) * n + x] == 0
                        && art.modules[(y + 1) * n + x + 1] == 0;
                    if is_empty_nbr && (h % density_mod == 0) {
                        let dx = cx + 0.35;
                        let dy = cy + 0.35;
                        let kind = (h >> 4) % 4;
                        if kind == 0 {
                            // Lavender 4-point sparkle with dark outline
                            let _ = writeln!(
                                out,
                                r##"<path d="M {dx:.2} {:.2} L {:.2} {:.2} L {:.2} {dy:.2} L {:.2} {:.2} L {dx:.2} {:.2} L {:.2} {:.2} L {:.2} {dy:.2} L {:.2} {:.2} Z" fill="#a483ff" stroke="{ink}" stroke-width="0.14" stroke-linejoin="round"/>"##,
                                dy - 0.72,
                                dx + 0.22, dy - 0.22,
                                dx + 0.72,
                                dx + 0.22, dy + 0.22,
                                dy + 0.72,
                                dx - 0.22, dy + 0.22,
                                dx - 0.72,
                                dx - 0.22, dy - 0.22,
                            );
                        } else if kind == 1 {
                            // Pink heart with dark outline
                            let _ = writeln!(
                                out,
                                r##"<path d="M {dx:.2} {:.2} C {:.2} {:.2}, {:.2} {:.2}, {dx:.2} {:.2} C {:.2} {:.2}, {:.2} {:.2}, {dx:.2} {:.2} Z" fill="#ff7aa8" stroke="{ink}" stroke-width="0.14" stroke-linejoin="round"/>"##,
                                dy + 0.50,
                                dx - 0.80, dy - 0.05,
                                dx - 0.42, dy - 0.70,
                                dy - 0.28,
                                dx + 0.42, dy - 0.70,
                                dx + 0.80, dy - 0.05,
                                dy + 0.50,
                            );
                        } else if kind == 2 {
                            // Gold star / crown sparkle
                            let _ = writeln!(
                                out,
                                r##"<polygon points="{dx:.2},{:.2} {:.2},{:.2} {:.2},{:.2} {:.2},{:.2} {:.2},{:.2}" fill="#ffda66" stroke="{ink}" stroke-width="0.14" stroke-linejoin="round"/>"##,
                                dy - 0.72,
                                dx + 0.58, dy + 0.56,
                                dx - 0.68, dy - 0.20,
                                dx + 0.68, dy - 0.20,
                                dx - 0.58, dy + 0.56,
                            );
                        } else {
                            // Mint ring dot
                            let _ = writeln!(
                                out,
                                r##"<circle cx="{dx:.2}" cy="{dy:.2}" r="0.42" fill="#68d999" stroke="{ink}" stroke-width="0.14"/>"##,
                            );
                        }
                    }
                }
                continue;
            }

            // Function modules (timing, alignment, format) stay high-contrast & solid
            if art.function_mask[idx] != 0 && !classic {
                let rx = q + x as f64 + 0.06;
                let ry = q + y as f64 + 0.06;
                let _ = writeln!(
                    out,
                    r#"<rect x="{rx:.2}" y="{ry:.2}" width="0.88" height="0.88" rx="0.22" fill="{ink}"/>"#
                );
                continue;
            }

            match opts.style {
                RenderModuleStyle::Classic => {
                    let rx = q + x as f64;
                    let ry = q + y as f64;
                    let _ = writeln!(
                        out,
                        r#"<rect x="{rx:.2}" y="{ry:.2}" width="1" height="1" fill="{ink}"/>"#
                    );
                }
                RenderModuleStyle::Dots => {
                    let r = 0.42;
                    let _ = writeln!(
                        out,
                        r#"<circle cx="{cx:.2}" cy="{cy:.2}" r="{r:.2}" fill="{ink}"/>"#
                    );
                }
                RenderModuleStyle::Marker => {
                    let right_dark = x + 1 < n && !is_in_finder(x + 1, y, n) && art.modules[y * n + x + 1] != 0;
                    let down_dark = y + 1 < n && !is_in_finder(x, y + 1, n) && art.modules[(y + 1) * n + x] != 0;
                    let rx = q + x as f64 + 0.08;
                    let ry = q + y as f64 + 0.08;
                    let _ = writeln!(
                        out,
                        r#"<rect x="{rx:.2}" y="{ry:.2}" width="0.84" height="0.84" rx="0.32" fill="{ink}"/>"#
                    );
                    if right_dark {
                        let _ = writeln!(
                            out,
                            r#"<rect x="{:.2}" y="{:.2}" width="0.56" height="0.68" fill="{ink}"/>"#,
                            q + x as f64 + 0.72,
                            q + y as f64 + 0.16
                        );
                    }
                    if down_dark {
                        let _ = writeln!(
                            out,
                            r#"<rect x="{:.2}" y="{:.2}" width="0.68" height="0.56" fill="{ink}"/>"#,
                            q + x as f64 + 0.16,
                            q + y as f64 + 0.72
                        );
                    }
                }
                RenderModuleStyle::Doodle => {
                    // Organic hand-drawn sketch strokes: merge adjacent modules into ink dashes + dots
                    let right_dark = x + 1 < n
                        && !is_in_finder(x + 1, y, n)
                        && art.modules[y * n + x + 1] != 0
                        && art.function_mask[y * n + x + 1] == 0;
                    let down_dark = y + 1 < n
                        && !is_in_finder(x, y + 1, n)
                        && art.modules[(y + 1) * n + x] != 0
                        && art.function_mask[(y + 1) * n + x] == 0;
                    let jx = ((h & 0xF) as f64 / 15.0 - 0.5) * 0.08;
                    let jy = (((h >> 4) & 0xF) as f64 / 15.0 - 0.5) * 0.08;
                    if right_dark && (h % 3 != 0) {
                        let _ = writeln!(
                            out,
                            r#"<line x1="{:.2}" y1="{:.2}" x2="{:.2}" y2="{:.2}" stroke="{ink}" stroke-width="0.72" stroke-linecap="round"/>"#,
                            cx + jx,
                            cy + jy,
                            cx + 1.0 - jx,
                            cy - jy
                        );
                    } else if down_dark && (h % 2 == 0) {
                        let _ = writeln!(
                            out,
                            r#"<line x1="{:.2}" y1="{:.2}" x2="{:.2}" y2="{:.2}" stroke="{ink}" stroke-width="0.72" stroke-linecap="round"/>"#,
                            cx + jx,
                            cy + jy,
                            cx - jx,
                            cy + 1.0 - jy
                        );
                    } else {
                        let _ = writeln!(
                            out,
                            r#"<circle cx="{:.2}" cy="{:.2}" r="0.39" fill="{ink}"/>"#,
                            cx + jx,
                            cy + jy
                        );
                    }
                }
                RenderModuleStyle::Icons => {
                    let kind = h % 3;
                    if kind == 0 {
                        // 4-point sparkle
                        let _ = writeln!(
                            out,
                            r#"<path d="M {cx:.2} {:.2} L {:.2} {:.2} L {:.2} {cy:.2} L {:.2} {:.2} L {cx:.2} {:.2} L {:.2} {:.2} L {:.2} {cy:.2} L {:.2} {:.2} Z" fill="{ink}"/>"#,
                            cy - 0.46,
                            cx + 0.16, cy - 0.16,
                            cx + 0.46,
                            cx + 0.16, cy + 0.16,
                            cy + 0.46,
                            cx - 0.16, cy + 0.16,
                            cx - 0.46,
                            cx - 0.16, cy - 0.16,
                        );
                    } else if kind == 1 {
                        // Diamond
                        let _ = writeln!(
                            out,
                            r#"<polygon points="{cx:.2},{:.2} {:.2},{cy:.2} {cx:.2},{:.2} {:.2},{cy:.2}" fill="{ink}"/>"#,
                            cy - 0.44,
                            cx + 0.44,
                            cy + 0.44,
                            cx - 0.44
                        );
                    } else {
                        // Rounded square
                        let _ = writeln!(
                            out,
                            r#"<rect x="{:.2}" y="{:.2}" width="0.80" height="0.80" rx="0.24" fill="{ink}"/>"#,
                            cx - 0.40,
                            cy - 0.40
                        );
                    }
                }
                RenderModuleStyle::Emote => {
                    if h % 5 == 0 {
                        // Cute mini face dot
                        let _ = writeln!(
                            out,
                            r#"<circle cx="{cx:.2}" cy="{cy:.2}" r="0.44" fill="{ink}"/>"#
                        );
                        let _ = writeln!(
                            out,
                            r#"<circle cx="{:.2}" cy="{:.2}" r="0.08" fill="{paper}"/>"#,
                            cx - 0.14,
                            cy - 0.08
                        );
                        let _ = writeln!(
                            out,
                            r#"<circle cx="{:.2}" cy="{:.2}" r="0.08" fill="{paper}"/>"#,
                            cx + 0.14,
                            cy - 0.08
                        );
                    } else {
                        let _ = writeln!(
                            out,
                            r#"<circle cx="{cx:.2}" cy="{cy:.2}" r="0.41" fill="{ink}"/>"#
                        );
                    }
                }
            }
        }
    }

    if let (Some(uri), Some((bx, by, bw, bh))) = (opts.character_data_uri.as_deref(), char_box) {
        let gx = q + bx;
        let gy = q + by;
        let _ = writeln!(
            out,
            r#"<rect x="{:.2}" y="{:.2}" width="{:.2}" height="{:.2}" rx="1.15" fill="{paper}"/>"#,
            gx - 0.2,
            gy - 0.2,
            bw + 0.4,
            bh + 0.4
        );
        let _ = writeln!(
            out,
            r#"<image x="{gx:.2}" y="{gy:.2}" width="{bw:.2}" height="{bh:.2}" href="{uri}" preserveAspectRatio="xMidYMid meet"/>"#
        );
    }

    if let (Some(text), Some((hx, hy, hw, hh))) = (caption, hand_box) {
        draw_inline_hand_text_svg(
            &mut out,
            text,
            opts.hand_font,
            q + hx,
            q + hy,
            hw,
            hh,
            &ink,
            &paper,
        );
    }

    draw_outer_frame_svg(&mut out, total, opts.frame_style, opts.frame_text.as_deref(), &opts.ink, &paper);

    let _ = writeln!(out, "</svg>");
    Ok((out, art))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn renders_all_styles_as_valid_svg() {
        let styles = [
            RenderModuleStyle::Doodle,
            RenderModuleStyle::Marker,
            RenderModuleStyle::Icons,
            RenderModuleStyle::Emote,
            RenderModuleStyle::Dots,
            RenderModuleStyle::Classic,
        ];
        for style in styles {
            let opts = RenderOptions {
                style,
                hand_text: Some("BAYAR DI SINI!".to_string()),
                ..Default::default()
            };
            let (svg, art) = render_art_qr_svg("https://example.com/", &opts).unwrap();
            assert!(svg.starts_with("<svg "));
            assert!(svg.contains("<path d="));
            assert!(svg.ends_with("</svg>\n"));
            assert!(art.size >= 21);
        }
    }
}
