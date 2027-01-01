use crate::qr::EcLevel;
use crate::QrCoreError;
use qrcode::bits::Bits;
use qrcode::types::{EcLevel as QrLibEcLevel, Version};
use qrcode::{Color, QrCode};
use serde::Serialize;

// Copied from the `qrcode` crate v0.14.1 (`src/ec.rs`, MIT/Apache-2.0).
// Normal versions 1..=20, EC level column order: [L, M, Q, H].
const EC_BYTES_PER_BLOCK: [[usize; 4]; 20] = [
    [7, 10, 13, 17],  // 1
    [10, 16, 22, 28], // 2
    [15, 26, 18, 22], // 3
    [20, 18, 26, 16], // 4
    [26, 24, 18, 22], // 5
    [18, 16, 24, 28], // 6
    [20, 18, 18, 26], // 7
    [24, 22, 22, 26], // 8
    [30, 22, 20, 24], // 9
    [18, 26, 24, 28], // 10
    [20, 30, 28, 24], // 11
    [24, 22, 26, 28], // 12
    [26, 22, 24, 22], // 13
    [30, 24, 20, 24], // 14
    [22, 24, 30, 24], // 15
    [24, 28, 24, 30], // 16
    [28, 28, 28, 28], // 17
    [30, 26, 28, 28], // 18
    [28, 26, 26, 26], // 19
    [28, 26, 30, 28], // 20
];

// (block_1_data_bytes, block_1_count, block_2_data_bytes, block_2_count)
const DATA_BYTES_PER_BLOCK: [[(usize, usize, usize, usize); 4]; 20] = [
    [(19, 1, 0, 0), (16, 1, 0, 0), (13, 1, 0, 0), (9, 1, 0, 0)],          // 1
    [(34, 1, 0, 0), (28, 1, 0, 0), (22, 1, 0, 0), (16, 1, 0, 0)],         // 2
    [(55, 1, 0, 0), (44, 1, 0, 0), (17, 2, 0, 0), (13, 2, 0, 0)],         // 3
    [(80, 1, 0, 0), (32, 2, 0, 0), (24, 2, 0, 0), (9, 4, 0, 0)],          // 4
    [(108, 1, 0, 0), (43, 2, 0, 0), (15, 2, 16, 2), (11, 2, 12, 2)],      // 5
    [(68, 2, 0, 0), (27, 4, 0, 0), (19, 4, 0, 0), (15, 4, 0, 0)],         // 6
    [(78, 2, 0, 0), (31, 4, 0, 0), (14, 2, 15, 4), (13, 4, 14, 1)],       // 7
    [(97, 2, 0, 0), (38, 2, 39, 2), (18, 4, 19, 2), (14, 4, 15, 2)],      // 8
    [(116, 2, 0, 0), (36, 3, 37, 2), (16, 4, 17, 4), (12, 4, 13, 4)],     // 9
    [(68, 2, 69, 2), (43, 4, 44, 1), (19, 6, 20, 2), (15, 6, 16, 2)],     // 10
    [(81, 4, 0, 0), (50, 1, 51, 4), (22, 4, 23, 4), (12, 3, 13, 8)],      // 11
    [(92, 2, 93, 2), (36, 6, 37, 2), (20, 4, 21, 6), (14, 7, 15, 4)],     // 12
    [(107, 4, 0, 0), (37, 8, 38, 1), (20, 8, 21, 4), (11, 12, 12, 4)],    // 13
    [(115, 3, 116, 1), (40, 4, 41, 5), (16, 11, 17, 5), (12, 11, 13, 5)], // 14
    [(87, 5, 88, 1), (41, 5, 42, 5), (24, 5, 25, 7), (12, 11, 13, 7)],    // 15
    [(98, 5, 99, 1), (45, 7, 46, 3), (19, 15, 20, 2), (15, 3, 16, 13)],   // 16
    [(107, 1, 108, 5), (46, 10, 47, 1), (22, 1, 23, 15), (14, 2, 15, 17)],// 17
    [(120, 5, 121, 1), (43, 9, 44, 4), (22, 17, 23, 1), (14, 2, 15, 19)], // 18
    [(113, 3, 114, 4), (44, 3, 45, 11), (21, 17, 22, 4), (13, 9, 14, 16)],// 19
    [(107, 3, 108, 5), (41, 3, 42, 13), (24, 15, 25, 5), (15, 15, 16, 10)],// 20
];

fn ec_col(ec: QrLibEcLevel) -> usize {
    match ec {
        QrLibEcLevel::L => 0,
        QrLibEcLevel::M => 1,
        QrLibEcLevel::Q => 2,
        QrLibEcLevel::H => 3,
    }
}

fn from_lib_ec(ec: QrLibEcLevel) -> EcLevel {
    match ec {
        QrLibEcLevel::L => EcLevel::L,
        QrLibEcLevel::M => EcLevel::M,
        QrLibEcLevel::Q => EcLevel::Q,
        QrLibEcLevel::H => EcLevel::H,
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct ArtQr {
    pub size: usize,
    pub version: u8,
    pub ec_level: EcLevel,
    pub mask: u8,
    pub modules: Vec<u8>,
    pub function_mask: Vec<u8>,
    /// -1 = function module, -2 = remainder bit, else interleaved codeword index.
    pub codeword_map: Vec<i32>,
    /// Per codeword: 0 = data, 1 = padding, 2 = EC.
    pub codeword_kind: Vec<u8>,
    /// Per codeword: Reed-Solomon block index.
    pub codeword_block: Vec<u16>,
    /// Per block: max correctable erroneous codewords (`ec_per_block / 2`).
    pub block_budget: Vec<u16>,
}

fn is_version_info(version: u8, size: usize, x: usize, y: usize) -> bool {
    if version < 7 {
        return false;
    }
    let tr = x >= size - 11 && x < size - 8 && y < 6;
    let bl = y >= size - 11 && y < size - 8 && x < 6;
    tr || bl
}

/// Decodes the ISO/IEC 18004 format information around the top-left finder
/// and returns `(ec_bits, mask_pattern)`.
fn decode_format_info(modules: &[u8], size: usize) -> (u8, u8) {
    // Top-left copy, MSB (bit 14) to LSB (bit 0):
    // row 8, cols 0..=5, 7, 8 then col 8, rows 7, 5..=0
    let coords: [(usize, usize); 15] = [
        (0, 8),
        (1, 8),
        (2, 8),
        (3, 8),
        (4, 8),
        (5, 8),
        (7, 8),
        (8, 8),
        (8, 7),
        (8, 5),
        (8, 4),
        (8, 3),
        (8, 2),
        (8, 1),
        (8, 0),
    ];
    let mut raw: u16 = 0;
    for (x, y) in coords {
        raw = (raw << 1) | (modules[y * size + x] as u16 & 1);
    }
    let unmasked = raw ^ 0b101010000010010;
    let ec_bits = ((unmasked >> 13) & 0b11) as u8;
    let mask = ((unmasked >> 10) & 0b111) as u8;
    (ec_bits, mask)
}

pub fn generate_art_qr(data: &str, min_version: u8) -> Result<ArtQr, QrCoreError> {
    if data.is_empty() {
        return Err(QrCoreError::QrGeneration("Teks tidak boleh kosong".into()));
    }
    let start_v = min_version.clamp(1, 20);
    let bytes = data.as_bytes();

    let mut chosen: Option<(QrCode, u8, QrLibEcLevel)> = None;
    'outer: for ec in [QrLibEcLevel::H, QrLibEcLevel::Q] {
        for v in start_v..=20 {
            if let Ok(code) = QrCode::with_version(bytes, Version::Normal(v as i16), ec) {
                chosen = Some((code, v, ec));
                break 'outer;
            }
        }
    }

    let (code, version_num, lib_ec) = chosen.ok_or_else(|| {
        QrCoreError::QrGeneration("Teks terlalu panjang untuk mode art".into())
    })?;

    let size = code.width();
    let colors = code.to_colors();
    let mut modules = Vec::with_capacity(size * size);
    let mut function_mask = Vec::with_capacity(size * size);
    for y in 0..size {
        for x in 0..size {
            let idx = y * size + x;
            modules.push(u8::from(matches!(colors[idx], Color::Dark)));
            function_mask.push(u8::from(
                code.is_functional(x, y) || is_version_info(version_num, size, x, y),
            ));
        }
    }

    let version = Version::Normal(version_num as i16);
    let used_cw = {
        let mut bits = Bits::new(version);
        bits.push_optimal_data(bytes).map(|()| ((bits.len() + 4) + 7) / 8).ok()
    };

    build_art_qr_from_parts(version_num, lib_ec, size, modules, function_mask, used_cw)
}

fn ec_from_format_bits(ec_bits: u8) -> QrLibEcLevel {
    match ec_bits {
        0b01 => QrLibEcLevel::L,
        0b00 => QrLibEcLevel::M,
        0b11 => QrLibEcLevel::Q,
        0b10 => QrLibEcLevel::H,
        _ => QrLibEcLevel::M,
    }
}

/// Builds an `ArtQr` directly from an imported QR bit matrix, preserving the
/// original grid, version, mask, encoding, and error correction level.
pub fn art_qr_from_matrix(modules: &[u8], size: usize) -> Result<ArtQr, QrCoreError> {
    if size < 21 || (size - 17) % 4 != 0 {
        return Err(QrCoreError::QrGeneration(format!(
            "Ukuran matriks QR tidak valid: {size}"
        )));
    }
    let version_num = ((size - 17) / 4) as u8;
    if !(1..=20).contains(&version_num) {
        return Err(QrCoreError::QrGeneration(format!(
            "Versi QR V{version_num} di luar rentang art (V1-V20)"
        )));
    }
    if modules.len() != size * size {
        return Err(QrCoreError::QrGeneration(
            "Panjang array modul tidak cocok dengan ukuran".into(),
        ));
    }

    let (ec_bits, _mask) = decode_format_info(modules, size);
    let lib_ec = ec_from_format_bits(ec_bits);
    let ver = Version::Normal(version_num as i16);
    let mut function_mask = Vec::with_capacity(size * size);
    for y in 0..size {
        for x in 0..size {
            let is_func = qrcode::canvas::is_functional(ver, size as i16, x as i16, y as i16)
                || is_version_info(version_num, size, x, y);
            function_mask.push(u8::from(is_func));
        }
    }

    build_art_qr_from_parts(
        version_num,
        lib_ec,
        size,
        modules.to_vec(),
        function_mask,
        None,
    )
}

fn build_art_qr_from_parts(
    version_num: u8,
    lib_ec: QrLibEcLevel,
    size: usize,
    modules: Vec<u8>,
    function_mask: Vec<u8>,
    used_cw_override: Option<usize>,
) -> Result<ArtQr, QrCoreError> {
    let row = (version_num - 1) as usize;
    let col = ec_col(lib_ec);
    let (b1_size, b1_count, b2_size, b2_count) = DATA_BYTES_PER_BLOCK[row][col];
    let ec_per_block = EC_BYTES_PER_BLOCK[row][col];
    let num_blocks = b1_count + b2_count;
    let data_cw = b1_size * b1_count + b2_size * b2_count;
    let ec_cw = num_blocks * ec_per_block;
    let total_cw = data_cw + ec_cw;

    let mut block_sizes = Vec::with_capacity(num_blocks);
    for _ in 0..b1_count {
        block_sizes.push(b1_size);
    }
    for _ in 0..b2_count {
        block_sizes.push(b2_size);
    }

    let used_cw = used_cw_override.unwrap_or(data_cw).min(data_cw);

    // Build interleaved codeword -> block index and kind maps.
    let mut codeword_block = Vec::with_capacity(total_cw);
    let mut codeword_kind = Vec::with_capacity(total_cw);
    let max_data_size = b1_size.max(b2_size);
    for pos in 0..max_data_size {
        for blk in 0..num_blocks {
            if pos < block_sizes[blk] {
                let kind = if codeword_block.len() < used_cw { 0 } else { 1 };
                codeword_block.push(blk as u16);
                codeword_kind.push(kind);
            }
        }
    }
    for _pos in 0..ec_per_block {
        for blk in 0..num_blocks {
            codeword_block.push(blk as u16);
            codeword_kind.push(2);
        }
    }
    debug_assert_eq!(codeword_block.len(), total_cw);

    // Zigzag placement mapping (mirrors ISO/IEC 18004 & qrcode::canvas::DataModuleIter).
    let mut codeword_map = vec![-1i32; size * size];
    let mut bit: usize = 0;
    let mut x: isize = (size as isize) - 1;
    let mut upward = true;
    while x > 0 {
        if x == 6 {
            x -= 1;
        }
        for i in 0..size {
            let y = if upward { size - 1 - i } else { i };
            for dx in 0..2 {
                let cx = (x - dx) as usize;
                let idx = y * size + cx;
                if function_mask[idx] == 0 {
                    let cw = bit / 8;
                    codeword_map[idx] = if cw < total_cw { cw as i32 } else { -2 };
                    bit += 1;
                }
            }
        }
        upward = !upward;
        x -= 2;
    }

    let block_budget = vec![(ec_per_block / 2) as u16; num_blocks];
    let (_ec_bits, mask) = decode_format_info(&modules, size);

    Ok(ArtQr {
        size,
        version: version_num,
        ec_level: from_lib_ec(lib_ec),
        mask,
        modules,
        function_mask,
        codeword_map,
        codeword_kind,
        codeword_block,
        block_budget,
    })
}

/// Computes which conflicting modules must be repaired (restored to their true QR value)
/// so that each Reed-Solomon block stays within `block_budget[blk].saturating_sub(margin)`.
pub fn plan_repairs(
    data: &str,
    min_version: u8,
    conflicts: &[u8],
    priority: &[u8],
    margin: u8,
) -> Result<Vec<u8>, QrCoreError> {
    let art = generate_art_qr(data, min_version)?;
    plan_repairs_core(&art, conflicts, priority, margin)
}

pub fn plan_repairs_for_matrix(
    modules: &[u8],
    size: usize,
    conflicts: &[u8],
    priority: &[u8],
    margin: u8,
) -> Result<Vec<u8>, QrCoreError> {
    let art = art_qr_from_matrix(modules, size)?;
    plan_repairs_core(&art, conflicts, priority, margin)
}

fn plan_repairs_core(
    art: &ArtQr,
    conflicts: &[u8],
    priority: &[u8],
    margin: u8,
) -> Result<Vec<u8>, QrCoreError> {
    let n = art.size * art.size;
    if conflicts.len() != n || priority.len() != n {
        return Err(QrCoreError::QrGeneration(format!(
            "Ukuran conflicts/priority tidak cocok (diharapkan {n})"
        )));
    }

    let mut repair = vec![0u8; n];
    // Always repair function modules that have conflicts.
    for i in 0..n {
        if art.function_mask[i] != 0 && conflicts[i] != 0 {
            repair[i] = 1;
        }
    }

    let total_cw = art.codeword_block.len();
    let num_blocks = art.block_budget.len();

    // Group conflict modules by codeword index.
    let mut cw_conflicts: Vec<Vec<usize>> = vec![Vec::new(); total_cw];
    for i in 0..n {
        let cw = art.codeword_map[i];
        if cw >= 0 && conflicts[i] != 0 {
            cw_conflicts[cw as usize].push(i);
        }
    }

    for blk in 0..num_blocks {
        let budget = art.block_budget[blk].saturating_sub(margin as u16) as usize;
        // Collect erroneous codewords in this block with (max_priority, conflict_count, cw_idx).
        let mut erroneous: Vec<(u8, usize, usize)> = Vec::new();
        for cw in 0..total_cw {
            if art.codeword_block[cw] as usize == blk && !cw_conflicts[cw].is_empty() {
                let max_prio = cw_conflicts[cw]
                    .iter()
                    .map(|&idx| priority[idx])
                    .max()
                    .unwrap_or(0);
                erroneous.push((max_prio, cw_conflicts[cw].len(), cw));
            }
        }

        if erroneous.len() <= budget {
            continue;
        }

        // Repair lowest priority first; tie-break by fewest conflict modules.
        erroneous.sort_by_key(|&(prio, count, cw)| (prio, count, cw));
        let to_repair = erroneous.len() - budget;
        for &(_, _, cw) in &erroneous[..to_repair] {
            for &idx in &cw_conflicts[cw] {
                repair[idx] = 1;
            }
        }
    }

    Ok(repair)
}

#[cfg(test)]
mod tests {
    use super::*;
    use qrcode::canvas::{is_functional, Canvas};

    fn expected_remainder_bits(v: u8) -> usize {
        match v {
            1 => 0,
            2..=6 => 7,
            7..=13 => 0,
            14..=20 => 3,
            _ => 0,
        }
    }

    #[test]
    fn non_functional_count_matches_tables_v4_to_v12() {
        for v in 4..=12u8 {
            for ec in [QrLibEcLevel::H, QrLibEcLevel::Q] {
                let ver = Version::Normal(v as i16);
                let mut canvas = Canvas::new(ver, ec);
                canvas.draw_all_functional_patterns();
                let w = ver.width() as usize;
                let mut non_func = 0usize;
                for y in 0..w {
                    for x in 0..w {
                        if !is_functional(ver, w as i16, x as i16, y as i16)
                            && !is_version_info(v, w, x, y)
                        {
                            non_func += 1;
                        }
                    }
                }
                let row = (v - 1) as usize;
                let col = ec_col(ec);
                let (b1s, b1c, b2s, b2c) = DATA_BYTES_PER_BLOCK[row][col];
                let ecpb = EC_BYTES_PER_BLOCK[row][col];
                let total_cw = b1s * b1c + b2s * b2c + (b1c + b2c) * ecpb;
                assert_eq!(
                    non_func,
                    total_cw * 8 + expected_remainder_bits(v),
                    "Mismatch for V{v} {ec:?}"
                );
            }
        }
    }

    #[test]
    fn codeword_map_matches_qrcode_canvas_placement() {
        let cases: [(u8, QrLibEcLevel, Vec<usize>); 2] = [
            (5, QrLibEcLevel::H, vec![0, 1, 17, 45, 46, 80, 133]),
            (10, QrLibEcLevel::Q, vec![0, 10, 153, 154, 220, 345]),
        ];

        for (v, ec, test_k) in cases {
            let ver = Version::Normal(v as i16);
            let w = ver.width() as usize;
            let row = (v - 1) as usize;
            let col = ec_col(ec);
            let (b1s, b1c, b2s, b2c) = DATA_BYTES_PER_BLOCK[row][col];
            let ecpb = EC_BYTES_PER_BLOCK[row][col];
            let data_cw = b1s * b1c + b2s * b2c;
            let ec_cw = (b1c + b2c) * ecpb;
            let total_cw = data_cw + ec_cw;

            // Build our zigzag map using the same functional mask as Canvas.
            let mut cw_map = vec![-1i32; w * w];
            let mut bit = 0usize;
            let mut x: isize = (w as isize) - 1;
            let mut upward = true;
            while x > 0 {
                if x == 6 {
                    x -= 1;
                }
                for i in 0..w {
                    let y = if upward { w - 1 - i } else { i };
                    for dx in 0..2 {
                        let cx = (x - dx) as usize;
                        if !is_functional(ver, w as i16, cx as i16, y as i16)
                            && !is_version_info(v, w, cx, y)
                        {
                            let cw = bit / 8;
                            cw_map[y * w + cx] = if cw < total_cw { cw as i32 } else { -2 };
                            bit += 1;
                        }
                    }
                }
                upward = !upward;
                x -= 2;
            }

            for k in test_k {
                let mut data = vec![0u8; data_cw];
                let mut ecc = vec![0u8; ec_cw];
                if k < data_cw {
                    data[k] = 0xFF;
                } else {
                    ecc[k - data_cw] = 0xFF;
                }
                let mut canvas = Canvas::new(ver, ec);
                canvas.draw_all_functional_patterns();
                canvas.draw_data(&data, &ecc);
                let colors = canvas.into_colors();

                for y in 0..w {
                    for cx in 0..w {
                        if is_functional(ver, w as i16, cx as i16, y as i16)
                            || is_version_info(v, w, cx, y)
                        {
                            continue;
                        }
                        let idx = y * w + cx;
                        let is_dark = matches!(colors[idx], Color::Dark);
                        assert_eq!(
                            is_dark,
                            cw_map[idx] == k as i32,
                            "Mismatch at V{v} {ec:?} k={k} ({cx},{y}): map={}",
                            cw_map[idx]
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn plan_repairs_respects_block_budget() {
        let data = "https://qrdoodle.id/";
        let art = generate_art_qr(data, 4).unwrap();
        let n = art.size * art.size;
        let mut conflicts = vec![0u8; n];
        let mut priority = vec![0u8; n];
        // Deterministic pseudo-random heavy conflict pattern
        let mut seed: u32 = 0x1234_5678;
        for i in 0..n {
            seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
            if (seed >> 24) < 160 {
                conflicts[i] = 1;
                priority[i] = ((seed >> 16) % 3 + 1) as u8;
            }
        }
        let margin = 2u8;
        let repair = plan_repairs(data, 4, &conflicts, &priority, margin).unwrap();

        // All conflicting function modules must be repaired.
        for i in 0..n {
            if art.function_mask[i] != 0 && conflicts[i] != 0 {
                assert_eq!(repair[i], 1);
            }
        }

        // Remaining erroneous codewords per block must be <= budget.
        for blk in 0..art.block_budget.len() {
            let budget = art.block_budget[blk].saturating_sub(margin as u16) as usize;
            let mut err_cws = std::collections::HashSet::new();
            for i in 0..n {
                let cw = art.codeword_map[i];
                if cw >= 0
                    && art.codeword_block[cw as usize] as usize == blk
                    && conflicts[i] != 0
                    && repair[i] == 0
                {
                    err_cws.insert(cw);
                }
            }
            assert!(
                err_cws.len() <= budget,
                "Block {blk} has {} erroneous codewords > budget {budget}",
                err_cws.len()
            );
        }
    }

    #[test]
    fn decode_format_info_matches_ec_level() {
        let art = generate_art_qr("https://qrdoodle.id/", 4).unwrap();
        let (ec_bits, mask) = decode_format_info(&art.modules, art.size);
        // ISO 18004 EC indicator bits: M=00, L=01, H=10, Q=11
        let expected = match art.ec_level {
            EcLevel::M => 0b00,
            EcLevel::L => 0b01,
            EcLevel::H => 0b10,
            EcLevel::Q => 0b11,
        };
        assert_eq!(ec_bits, expected, "Decoded EC bits mismatch");
        assert!(mask <= 7, "Invalid mask {mask}");
    }

    #[test]
    fn art_qr_from_matrix_preserves_v11_q_grid() {
        let code = QrCode::with_version(
            b"00020101021126610014COM.GO-JEK.WWW01189360091430000012340215ID10200123456780303UMI5204549953033605802ID5914KOPI NUSANTARA6007JAKARTA6304ABCD",
            Version::Normal(11),
            QrLibEcLevel::Q,
        )
        .unwrap();
        let size = code.width();
        let mods: Vec<u8> = code
            .to_colors()
            .into_iter()
            .map(|c| u8::from(matches!(c, Color::Dark)))
            .collect();

        let art = art_qr_from_matrix(&mods, size).unwrap();
        assert_eq!(art.version, 11);
        assert_eq!(art.ec_level, EcLevel::Q);
        assert_eq!(art.size, 61);
        assert_eq!(art.modules, mods);

        let conflicts = vec![1u8; size * size];
        let priority = vec![1u8; size * size];
        let repair = plan_repairs_for_matrix(&mods, size, &conflicts, &priority, 2).unwrap();
        assert_eq!(repair.len(), size * size);
    }
}
