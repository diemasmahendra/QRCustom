/* tslint:disable */
/* eslint-disable */

export function wasm_art_qr_from_matrix(modules: Uint8Array | number[], size: number): any;

export function wasm_assess_scannability(fg_hex: string, bg_hex: string): any;

export function wasm_build_qris(raw: string, amount?: bigint | null, fee_type?: string | null, fee_value?: number | null): string;

export function wasm_generate_art_qr(data: string, min_version: number): any;

export function wasm_generate_qr(data: string, ec_level: string): any;

export function wasm_parse_qris(raw: string): any;

export function wasm_plan_repairs(data: string, min_version: number, conflicts: Uint8Array | number[], priority: Uint8Array | number[], margin: number): Uint8Array;

export function wasm_plan_repairs_for_matrix(modules: Uint8Array | number[], size: number, conflicts: Uint8Array | number[], priority: Uint8Array | number[], margin: number): Uint8Array;

export function wasm_sample_qris(): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly wasm_art_qr_from_matrix: (a: number, b: number, c: number) => [number, number, number];
    readonly wasm_assess_scannability: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly wasm_build_qris: (a: number, b: number, c: number, d: bigint, e: number, f: number, g: number, h: number) => [number, number, number, number];
    readonly wasm_generate_art_qr: (a: number, b: number, c: number) => [number, number, number];
    readonly wasm_generate_qr: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly wasm_parse_qris: (a: number, b: number) => [number, number, number];
    readonly wasm_plan_repairs: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number, number];
    readonly wasm_plan_repairs_for_matrix: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number, number];
    readonly wasm_sample_qris: () => [number, number];
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
