export type EcLevel = "L" | "M" | "Q" | "H";

export interface QrMatrix {
  size: number;
  modules: number[];
  finder_mask: number[];
  ec_level: EcLevel;
}

export interface QrisTag {
  tag: string;
  value: string;
}

export interface QrisInfo {
  payload_format: string;
  is_dynamic: boolean;
  merchant_name: string;
  merchant_city: string;
  nmid: string | null;
  acquirer: string | null;
  merchant_criteria: string | null;
  mcc: string | null;
  currency: string | null;
  amount: string | null;
  country_code: string | null;
  crc: string;
  crc_valid: boolean;
  tags: QrisTag[];
}

export interface ScannabilityReport {
  contrast_ratio: number;
  rating: "excellent" | "good" | "warning" | "poor" | string;
  scannable: boolean;
  message: string;
}

export type InputMode = "url" | "text" | "wifi" | "whatsapp" | "qris";
export type DotStyle = "square" | "dots" | "rounded" | "diamond" | "classy" | "liquid";
export type EyeFrameStyle = "square" | "rounded" | "circle" | "leaf";
export type EyeBallStyle = "square" | "rounded" | "circle" | "diamond";
export type FrameStyle = "none" | "minimal" | "badge-bottom" | "qris-standee";

export interface QrDesignConfig {
  fgColor: string;
  fgColor2: string;
  useGradient: boolean;
  gradientAngle: number;
  bgColor: string;
  transparentBg: boolean;
  dotStyle: DotStyle;
  eyeFrameStyle: EyeFrameStyle;
  eyeBallStyle: EyeBallStyle;
  eyeColor: string;
  customEyeColor: boolean;
  logoDataUrl: string | null;
  logoSizePct: number;
  logoBgPadding: boolean;
  frameStyle: FrameStyle;
  frameLabel: string;
  frameSublabel: string;
  frameColor: string;
  ecLevel: EcLevel;
}
