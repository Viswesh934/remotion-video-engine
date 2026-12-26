import { loadFont as loadSans } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { DEFAULT_SHORTS_SAFE_ZONE, type GenreConfig } from "../types";

const sans = loadSans("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const mono = loadMono("normal", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

export const blueprintLightGenre: GenreConfig = {
  id: "blueprint-light",
  name: "Blueprint Light",
  description:
    "Pale drafting-grid canvas for tech architecture, systems, and mechanical cutaway Shorts.",
  format: {
    width: 1080,
    height: 1920,
    fps: 30,
    safeZone: DEFAULT_SHORTS_SAFE_ZONE,
  },
  palette: {
    background: "#F1F5F8",
    surface: "#E2EBF0",
    ink: "#14283C",
    muted: "#526678",
    accent: "#D97706",
    accentAlt: "#1D5E8C",
    highlight: "#FBBF24",
    danger: "#C62828",
    success: "#1F7A4C",
    border: "#14283C",
    captionBg: "#14283C",
    captionText: "#F1F5F8",
    captionActive: "#FBBF24",
  },
  pattern: "grid",
  typography: {
    headingFont: sans.fontFamily,
    bodyFont: sans.fontFamily,
    monoFont: mono.fontFamily,
    headingWeight: 700,
    bodyWeight: 500,
    captionWeight: 700,
  },
  captions: {
    maxWordsPerLine: 3,
    yFraction: 0.72,
    style: "pill",
  },
  motion: {
    springDamping: 16,
    springStiffness: 200,
    strokeWidth: 4,
    borderRadius: 8,
  },
  voice: {
    provider: "polly",
    defaultRate: "105%",
  },
};
