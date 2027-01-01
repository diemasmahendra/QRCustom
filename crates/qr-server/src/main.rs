use axum::{
    extract::{ConnectInfo, Query, Request, State},
    http::{header, StatusCode},
    middleware::{self, Next},
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use qr_core::{
    color::assess_scannability,
    qr::{generate_qr_matrix, EcLevel},
    qris::{build_qris_with_amount, parse_qris, QrisFee, QrisInfo},
    render::{
        find_style_preset, render_art_qr_svg, DoodleDensity, EyeInnerStyle, EyeOuterStyle,
        FrameStyle, HandFont, RenderModuleStyle, RenderOptions, API_STYLE_PRESETS,
    },
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::net::{IpAddr, SocketAddr};
use std::path::PathBuf;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};
use tower_http::cors::{Any, CorsLayer};
use tower_http::services::{ServeDir, ServeFile};

const RATE_LIMIT_MAX: u32 = 60;
const RATE_LIMIT_WINDOW: Duration = Duration::from_secs(60);

#[derive(Clone)]
struct ApiState {
    api_key: Option<String>,
    rate_buckets: Arc<Mutex<HashMap<IpAddr, (u32, Instant)>>>,
}

#[derive(Serialize)]
struct ErrorResponse {
    error: String,
}

fn api_error(status: StatusCode, msg: impl ToString) -> (StatusCode, Json<ErrorResponse>) {
    (
        status,
        Json(ErrorResponse {
            error: msg.to_string(),
        }),
    )
}

async fn v1_guard(
    State(state): State<ApiState>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    req: Request,
    next: Next,
) -> axum::response::Response {
    if let Some(expected) = state.api_key.as_deref() {
        let header_key = req
            .headers()
            .get("x-api-key")
            .and_then(|v| v.to_str().ok());
        let query_key = req.uri().query().and_then(|q| {
            q.split('&').find_map(|pair| {
                let (k, v) = pair.split_once('=')?;
                if k == "api_key" {
                    Some(v)
                } else {
                    None
                }
            })
        });
        if header_key != Some(expected) && query_key != Some(expected) {
            return api_error(StatusCode::UNAUTHORIZED, "Missing or invalid X-API-Key")
                .into_response();
        }
    }

    let ip = addr.ip();
    let now = Instant::now();
    let retry_after = {
        let mut buckets = state.rate_buckets.lock().unwrap();
        if buckets.len() > 4096 {
            buckets.retain(|_, (_, start)| now.duration_since(*start) < RATE_LIMIT_WINDOW);
        }
        let entry = buckets.entry(ip).or_insert((0, now));
        if now.duration_since(entry.1) >= RATE_LIMIT_WINDOW {
            *entry = (1, now);
            None
        } else if entry.0 >= RATE_LIMIT_MAX {
            let rem = RATE_LIMIT_WINDOW
                .checked_sub(now.duration_since(entry.1))
                .unwrap_or_default()
                .as_secs()
                .max(1);
            Some(rem)
        } else {
            entry.0 += 1;
            None
        }
    };

    if let Some(secs) = retry_after {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            [(header::RETRY_AFTER, secs.to_string())],
            Json(ErrorResponse {
                error: format!("Rate limit exceeded ({RATE_LIMIT_MAX} req/min). Retry in {secs}s."),
            }),
        )
            .into_response();
    }

    next.run(req).await
}

async fn health(State(state): State<ApiState>) -> impl IntoResponse {
    Json(serde_json::json!({
        "status": "ok",
        "service": "qr-doodle-rust",
        "engine": "axum + wasm",
        "api_key_required": state.api_key.is_some(),
        "rate_limit_per_min": RATE_LIMIT_MAX,
        "v1_endpoints": [
            "GET /api/v1/styles",
            "GET /api/v1/qr/render",
            "POST /api/v1/qr/render",
            "GET /api/v1/qris/render",
            "POST /api/v1/qris/render",
            "GET /api/openapi.json"
        ]
    }))
}

async fn openapi_spec() -> impl IntoResponse {
    Json(serde_json::json!({
        "openapi": "3.0.3",
        "info": {
            "title": "QRmaker Render API",
            "version": "1.0.0",
            "description": "Styled QR & dynamic QRIS renderer (SVG, PNG, JSON) powered by Rust + Axum."
        },
        "paths": {
            "/api/v1/qr/render": {
                "get": { "summary": "Render styled QR code (query params)" },
                "post": { "summary": "Render styled QR code (JSON body)" }
            },
            "/api/v1/qris/render": {
                "get": { "summary": "Convert & render styled QRIS (query params)" },
                "post": { "summary": "Convert & render styled QRIS (JSON body)" }
            },
            "/api/qris/parse": {
                "post": { "summary": "Parse QRIS merchant, city, NMID & CRC" }
            },
            "/api/qris/convert": {
                "post": { "summary": "Convert static QRIS to dynamic QRIS with amount" }
            },
            "/api/scannability": {
                "post": { "summary": "Check foreground/background contrast ratio" }
            }
        }
    }))
}

#[derive(Deserialize)]
struct QrMatrixRequest {
    data: String,
    #[serde(default)]
    ec_level: EcLevel,
}

async fn api_qr_matrix(Json(req): Json<QrMatrixRequest>) -> impl IntoResponse {
    match generate_qr_matrix(&req.data, req.ec_level) {
        Ok(matrix) => (StatusCode::OK, Json(matrix)).into_response(),
        Err(e) => api_error(StatusCode::BAD_REQUEST, e).into_response(),
    }
}

#[derive(Deserialize)]
struct QrisParseRequest {
    raw: String,
}

async fn api_qris_parse(Json(req): Json<QrisParseRequest>) -> impl IntoResponse {
    match parse_qris(&req.raw) {
        Ok(info) => (StatusCode::OK, Json(info)).into_response(),
        Err(e) => api_error(StatusCode::BAD_REQUEST, e).into_response(),
    }
}

#[derive(Deserialize)]
struct QrisConvertRequest {
    raw: String,
    amount: Option<u64>,
    fee: Option<QrisFee>,
}

#[derive(Serialize)]
struct QrisConvertResponse {
    payload: String,
}

async fn api_qris_convert(Json(req): Json<QrisConvertRequest>) -> impl IntoResponse {
    match build_qris_with_amount(&req.raw, req.amount, req.fee) {
        Ok(payload) => (StatusCode::OK, Json(QrisConvertResponse { payload })).into_response(),
        Err(e) => api_error(StatusCode::BAD_REQUEST, e).into_response(),
    }
}

#[derive(Deserialize)]
struct ScannabilityRequest {
    fg_hex: String,
    bg_hex: String,
}

async fn api_scannability(Json(req): Json<ScannabilityRequest>) -> impl IntoResponse {
    match assess_scannability(&req.fg_hex, &req.bg_hex) {
        Ok(report) => (StatusCode::OK, Json(report)).into_response(),
        Err(e) => api_error(StatusCode::BAD_REQUEST, e).into_response(),
    }
}

#[derive(Debug, Clone, Copy, Deserialize, Default, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
enum RenderFormat {
    #[default]
    Svg,
    Png,
    Json,
}

#[derive(Deserialize)]
struct QrRenderRequest {
    data: String,
    #[serde(default)]
    format: RenderFormat,
    #[serde(default)]
    preset: Option<String>,
    #[serde(default)]
    ink: Option<String>,
    #[serde(default)]
    ink2: Option<String>,
    #[serde(default)]
    paper: Option<String>,
    #[serde(default)]
    frame_style: Option<FrameStyle>,
    #[serde(default)]
    frame_text: Option<String>,
    #[serde(default)]
    eye_outer: Option<EyeOuterStyle>,
    #[serde(default)]
    eye_inner: Option<EyeInnerStyle>,
    #[serde(default)]
    style: Option<RenderModuleStyle>,
    #[serde(default)]
    doodles: Option<bool>,
    #[serde(default = "default_seed")]
    seed: u32,
    #[serde(default = "default_size")]
    size: u32,
    #[serde(default = "default_ec_q")]
    ec_level: EcLevel,
    #[serde(default)]
    hand_text: Option<String>,
    #[serde(default)]
    hand_font: Option<HandFont>,
    #[serde(default)]
    doodle_density: Option<DoodleDensity>,
    #[serde(default)]
    character_id: Option<String>,
    #[serde(default)]
    char_size: Option<f64>,
    #[serde(default)]
    char_x: Option<f64>,
    #[serde(default)]
    char_y: Option<f64>,
}

#[derive(Deserialize)]
struct QrisRenderRequest {
    raw: String,
    amount: Option<u64>,
    fee: Option<QrisFee>,
    #[serde(default)]
    format: RenderFormat,
    #[serde(default)]
    preset: Option<String>,
    #[serde(default)]
    ink: Option<String>,
    #[serde(default)]
    ink2: Option<String>,
    #[serde(default)]
    paper: Option<String>,
    #[serde(default)]
    frame_style: Option<FrameStyle>,
    #[serde(default)]
    frame_text: Option<String>,
    #[serde(default)]
    eye_outer: Option<EyeOuterStyle>,
    #[serde(default)]
    eye_inner: Option<EyeInnerStyle>,
    #[serde(default)]
    style: Option<RenderModuleStyle>,
    #[serde(default)]
    doodles: Option<bool>,
    #[serde(default = "default_seed")]
    seed: u32,
    #[serde(default = "default_size")]
    size: u32,
    #[serde(default = "default_ec_q")]
    ec_level: EcLevel,
    #[serde(default)]
    hand_text: Option<String>,
    #[serde(default)]
    hand_font: Option<HandFont>,
    #[serde(default)]
    doodle_density: Option<DoodleDensity>,
    #[serde(default)]
    character_id: Option<String>,
    #[serde(default)]
    char_size: Option<f64>,
    #[serde(default)]
    char_x: Option<f64>,
    #[serde(default)]
    char_y: Option<f64>,
}

#[allow(clippy::too_many_arguments)]
fn build_render_options(
    preset: Option<&str>,
    ink: Option<String>,
    ink2: Option<String>,
    paper: Option<String>,
    frame_style: Option<FrameStyle>,
    frame_text: Option<String>,
    eye_outer: Option<EyeOuterStyle>,
    eye_inner: Option<EyeInnerStyle>,
    style: Option<RenderModuleStyle>,
    doodles: Option<bool>,
    doodle_density: Option<DoodleDensity>,
    seed: u32,
    size: u32,
    ec_level: EcLevel,
    hand_text: Option<String>,
    hand_font: Option<HandFont>,
    character_id: Option<String>,
    char_size: Option<f64>,
    char_x: Option<f64>,
    char_y: Option<f64>,
) -> RenderOptions {
    let p = preset.and_then(find_style_preset);
    let resolved_char = character_id.or_else(|| p.and_then(|x| x.character_id).map(str::to_string));
    let resolved_hand = hand_text.or_else(|| p.and_then(|x| x.default_hand_text).map(str::to_string));
    RenderOptions {
        ink: ink.unwrap_or_else(|| p.map_or("#1b1920", |x| x.ink).to_string()),
        ink2,
        paper: paper.unwrap_or_else(|| p.map_or("#ffffff", |x| x.paper).to_string()),
        frame_style: frame_style.unwrap_or_default(),
        frame_text,
        eye_outer: eye_outer.unwrap_or_default(),
        eye_inner: eye_inner.unwrap_or_default(),
        style: style.unwrap_or_else(|| p.map_or(RenderModuleStyle::Doodle, |x| x.style)),
        doodles: doodles.unwrap_or_else(|| p.map_or(true, |x| x.doodles)),
        doodle_density: doodle_density.unwrap_or_default(),
        seed,
        size,
        ec_level,
        hand_text: resolved_hand,
        hand_font: hand_font.unwrap_or_default(),
        character_id: resolved_char.clone(),
        char_size: char_size.unwrap_or(100.0),
        char_x: char_x.unwrap_or(0.0),
        char_y: char_y.unwrap_or(0.0),
        character_data_uri: load_character_data_uri(resolved_char.as_deref()),
    }
}

async fn api_v1_styles() -> impl IntoResponse {
    Json(serde_json::json!({
        "presets": API_STYLE_PRESETS,
        "module_styles": ["doodle", "marker", "icons", "emote", "dots", "classic"]
    }))
}
fn default_seed() -> u32 {
    42
}
fn default_size() -> u32 {
    720
}
fn default_ec_q() -> EcLevel {
    EcLevel::Q
}

#[derive(Serialize)]
struct QrRenderJsonResponse {
    svg: String,
    modules: usize,
    version: u8,
    ec_level: EcLevel,
}

#[derive(Serialize)]
struct QrisRenderJsonResponse {
    svg: String,
    payload: String,
    qris: QrisInfo,
    modules: usize,
    version: u8,
    ec_level: EcLevel,
}

fn strip_svg_white_bg(svg_bytes: &[u8]) -> Vec<u8> {
    let text = String::from_utf8_lossy(svg_bytes);
    let mut cleaned = text.into_owned();
    for needle in [
        r##"<rect width="320" height="320" fill="#ffffff"/>"##,
        r##"<rect width="320" height="320" fill="#fff"/>"##,
        r#"<rect width="320" height="320" fill="white"/>"#,
        r##"<rect x="0" y="0" width="320" height="320" fill="#ffffff"/>"##,
    ] {
        cleaned = cleaned.replace(needle, "");
    }
    cleaned.into_bytes()
}

fn strip_png_white_bg(png_bytes: &[u8]) -> Option<Vec<u8>> {
    let mut pixmap = resvg::tiny_skia::Pixmap::decode_png(png_bytes).ok()?;
    let w = pixmap.width() as usize;
    let h = pixmap.height() as usize;
    if w == 0 || h == 0 {
        return None;
    }
    let data = pixmap.data_mut();
    let is_near_white = |idx: usize, buf: &[u8]| -> bool {
        let p = idx * 4;
        let a = buf[p + 3];
        if a < 16 {
            return true;
        }
        buf[p] >= 238 && buf[p + 1] >= 238 && buf[p + 2] >= 238
    };

    let mut visited = vec![false; w * h];
    let mut queue = std::collections::VecDeque::new();
    for x in 0..w {
        for y in [0, h - 1] {
            let idx = y * w + x;
            if !visited[idx] && is_near_white(idx, data) {
                visited[idx] = true;
                queue.push_back((x, y));
            }
        }
    }
    for y in 0..h {
        for x in [0, w - 1] {
            let idx = y * w + x;
            if !visited[idx] && is_near_white(idx, data) {
                visited[idx] = true;
                queue.push_back((x, y));
            }
        }
    }

    while let Some((cx, cy)) = queue.pop_front() {
        let p = (cy * w + cx) * 4;
        data[p] = 0;
        data[p + 1] = 0;
        data[p + 2] = 0;
        data[p + 3] = 0;

        let neighbors = [
            (cx.wrapping_sub(1), cy),
            (cx + 1, cy),
            (cx, cy.wrapping_sub(1)),
            (cx, cy + 1),
        ];
        for (nx, ny) in neighbors {
            if nx < w && ny < h {
                let nidx = ny * w + nx;
                if !visited[nidx] && is_near_white(nidx, data) {
                    visited[nidx] = true;
                    queue.push_back((nx, ny));
                }
            }
        }
    }

    pixmap.encode_png().ok()
}

fn load_character_data_uri(character_id: Option<&str>) -> Option<String> {
    static CHAR_CACHE: OnceLock<Mutex<HashMap<String, String>>> = OnceLock::new();
    let id = character_id?.trim().to_ascii_lowercase();
    if id.is_empty() || id == "none" {
        return None;
    }
    if !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
        return None;
    }

    let cache = CHAR_CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    if let Some(hit) = cache.lock().unwrap().get(&id).cloned() {
        return Some(hit);
    }

    let dir = PathBuf::from("frontend/public/characters");
    for (ext, mime) in [("png", "image/png"), ("svg", "image/svg+xml")] {
        let path = dir.join(format!("{id}.{ext}"));
        if let Ok(bytes) = std::fs::read(&path) {
            let processed = if ext == "svg" {
                strip_svg_white_bg(&bytes)
            } else {
                strip_png_white_bg(&bytes).unwrap_or(bytes)
            };
            let uri = format!("data:{mime};base64,{}", BASE64.encode(processed));
            cache.lock().unwrap().insert(id, uri.clone());
            return Some(uri);
        }
    }
    None
}

fn svg_to_png(svg: &str, px_width: u32) -> Result<Vec<u8>, String> {
    let px_w = px_width.clamp(200, 2048);
    let opt = resvg::usvg::Options::default();
    let tree = resvg::usvg::Tree::from_str(svg, &opt).map_err(|e| e.to_string())?;
    let ratio = tree.size().height() / tree.size().width();
    let px_h = ((px_w as f32) * ratio).round().max(1.0) as u32;
    let mut pixmap = resvg::tiny_skia::Pixmap::new(px_w, px_h)
        .ok_or_else(|| "Failed to allocate PNG pixmap".to_string())?;
    let sx = px_w as f32 / tree.size().width();
    let sy = px_h as f32 / tree.size().height();
    resvg::render(
        &tree,
        resvg::tiny_skia::Transform::from_scale(sx, sy),
        &mut pixmap.as_mut(),
    );
    pixmap.encode_png().map_err(|e| e.to_string())
}

fn render_qr_response(
    data: &str,
    opts: RenderOptions,
    format: RenderFormat,
    cacheable: bool,
) -> axum::response::Response {
    let (svg, art) = match render_art_qr_svg(data, &opts) {
        Ok(res) => res,
        Err(e) => return api_error(StatusCode::BAD_REQUEST, e).into_response(),
    };

    let cache_val = if cacheable {
        "public, max-age=86400"
    } else {
        "no-store"
    };

    match format {
        RenderFormat::Svg => (
            StatusCode::OK,
            [
                (header::CONTENT_TYPE, "image/svg+xml; charset=utf-8"),
                (header::CACHE_CONTROL, cache_val),
            ],
            svg,
        )
            .into_response(),
        RenderFormat::Png => match svg_to_png(&svg, opts.size) {
            Ok(bytes) => (
                StatusCode::OK,
                [
                    (header::CONTENT_TYPE, "image/png"),
                    (header::CACHE_CONTROL, cache_val),
                ],
                bytes,
            )
                .into_response(),
            Err(e) => api_error(StatusCode::INTERNAL_SERVER_ERROR, e).into_response(),
        },
        RenderFormat::Json => (
            StatusCode::OK,
            Json(QrRenderJsonResponse {
                svg,
                modules: art.size,
                version: art.version,
                ec_level: art.ec_level,
            }),
        )
            .into_response(),
    }
}

fn handle_qris_render(req: QrisRenderRequest, cacheable: bool) -> axum::response::Response {
    let payload = match build_qris_with_amount(&req.raw, req.amount, req.fee) {
        Ok(p) => p,
        Err(e) => return api_error(StatusCode::BAD_REQUEST, e).into_response(),
    };
    let qris_info = match parse_qris(&payload) {
        Ok(info) => info,
        Err(e) => return api_error(StatusCode::BAD_REQUEST, e).into_response(),
    };
    let opts = build_render_options(
        req.preset.as_deref(),
        req.ink,
        req.ink2,
        req.paper,
        req.frame_style,
        req.frame_text,
        req.eye_outer,
        req.eye_inner,
        req.style,
        req.doodles,
        req.doodle_density,
        req.seed,
        req.size,
        req.ec_level,
        req.hand_text,
        req.hand_font,
        req.character_id,
        req.char_size,
        req.char_x,
        req.char_y,
    );

    if req.format == RenderFormat::Json {
        let (svg, art) = match render_art_qr_svg(&payload, &opts) {
            Ok(res) => res,
            Err(e) => return api_error(StatusCode::BAD_REQUEST, e).into_response(),
        };
        return (
            StatusCode::OK,
            Json(QrisRenderJsonResponse {
                svg,
                payload,
                qris: qris_info,
                modules: art.size,
                version: art.version,
                ec_level: art.ec_level,
            }),
        )
            .into_response();
    }

    render_qr_response(&payload, opts, req.format, cacheable)
}

async fn api_v1_qr_render_post(Json(req): Json<QrRenderRequest>) -> impl IntoResponse {
    let opts = build_render_options(
        req.preset.as_deref(),
        req.ink,
        req.ink2,
        req.paper,
        req.frame_style,
        req.frame_text,
        req.eye_outer,
        req.eye_inner,
        req.style,
        req.doodles,
        req.doodle_density,
        req.seed,
        req.size,
        req.ec_level,
        req.hand_text,
        req.hand_font,
        req.character_id,
        req.char_size,
        req.char_x,
        req.char_y,
    );
    render_qr_response(&req.data, opts, req.format, false)
}

async fn api_v1_qr_render_get(Query(req): Query<QrRenderRequest>) -> impl IntoResponse {
    let opts = build_render_options(
        req.preset.as_deref(),
        req.ink,
        req.ink2,
        req.paper,
        req.frame_style,
        req.frame_text,
        req.eye_outer,
        req.eye_inner,
        req.style,
        req.doodles,
        req.doodle_density,
        req.seed,
        req.size,
        req.ec_level,
        req.hand_text,
        req.hand_font,
        req.character_id,
        req.char_size,
        req.char_x,
        req.char_y,
    );
    render_qr_response(&req.data, opts, req.format, true)
}

async fn api_v1_qris_render_post(Json(req): Json<QrisRenderRequest>) -> impl IntoResponse {
    handle_qris_render(req, false)
}

async fn api_v1_qris_render_get(Query(req): Query<QrisRenderRequest>) -> impl IntoResponse {
    handle_qris_render(req, true)
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "qr_server=info,tower_http=info".into()),
        )
        .init();

    let api_key = std::env::var("QRMAKER_API_KEY")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let state = ApiState {
        api_key,
        rate_buckets: Arc::new(Mutex::new(HashMap::new())),
    };

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let v1_routes = Router::new()
        .route("/styles", get(api_v1_styles))
        .route(
            "/qr/render",
            get(api_v1_qr_render_get).post(api_v1_qr_render_post),
        )
        .route(
            "/qris/render",
            get(api_v1_qris_render_get).post(api_v1_qris_render_post),
        )
        .layer(middleware::from_fn_with_state(state.clone(), v1_guard));

    let api_routes = Router::new()
        .route("/health", get(health))
        .route("/openapi.json", get(openapi_spec))
        .route("/qr/matrix", post(api_qr_matrix))
        .route("/qris/parse", post(api_qris_parse))
        .route("/qris/convert", post(api_qris_convert))
        .route("/scannability", post(api_scannability))
        .nest("/v1", v1_routes)
        .with_state(state);

    let dist_dir = PathBuf::from("frontend/dist");
    let index_file = dist_dir.join("index.html");

    let app = Router::new()
        .nest("/api", api_routes)
        .fallback_service(ServeDir::new(dist_dir).not_found_service(ServeFile::new(index_file)))
        .layer(cors);

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("QRmaker server listening on http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await
    .unwrap();
}
