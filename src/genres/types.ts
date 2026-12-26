export interface SafeZone {
  /** Top fraction reserved for platform UI (0..1) */
  top: number;
  /** Bottom fraction reserved for captions/description/audio bar (0..1) */
  bottom: number;
  /** Left fraction margin (0..1) */
  left: number;
  /** Right fraction reserved for like/comment/share rail (0..1) */
  right: number;
}

export const DEFAULT_SHORTS_SAFE_ZONE: SafeZone = {
  top: 0.1,
  bottom: 0.18,
  left: 0.06,
  right: 0.12,
};

export interface GenrePalette {
  background: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentAlt: string;
  highlight: string;
  danger: string;
  success: string;
  border: string;
  captionBg: string;
  captionText: string;
  captionActive: string;
}

export type BackgroundPattern = "paper" | "grid" | "dots" | "clean";

export interface GenreTypography {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  headingWeight: number;
  bodyWeight: number;
  captionWeight: number;
}

export interface GenreMotion {
  springDamping: number;
  springStiffness: number;
  strokeWidth: number;
  borderRadius: number;
}

export interface GenreConfig {
  id: string;
  name: string;
  description: string;
  format: {
    width: number;
    height: number;
    fps: number;
    safeZone: SafeZone;
  };
  palette: GenrePalette;
  pattern: BackgroundPattern;
  typography: GenreTypography;
  captions: {
    maxWordsPerLine: number;
    /** Vertical anchor from top as fraction (0..1) inside frame */
    yFraction: number;
    style: "pill" | "underline" | "clean";
  };
  motion: GenreMotion;
  voice: {
    provider: "polly" | "custom";
    defaultRate: string;
  };
}
