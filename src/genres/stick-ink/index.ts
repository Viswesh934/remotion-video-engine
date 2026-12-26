import { loadFont as loadHeading } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadHand } from "@remotion/google-fonts/PatrickHand";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { DEFAULT_SHORTS_SAFE_ZONE, type GenreConfig } from "../types";

const heading = loadHeading("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const hand = loadHand("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const mono = loadMono("normal", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

export const stickInkGenre: GenreConfig = {
  id: "stick-ink",
  name: "Stick Ink",
  description:
    "Go-to sketchbook stick-figure explainer style on warm paper with bold ink lines and vermilion accents.",
  format: {
    width: 1080,
    height: 1920,
    fps: 30,
    safeZone: DEFAULT_SHORTS_SAFE_ZONE,
  },
  palette: {
    background: "#FBF8F1",
    surface: "#F2ECE0",
    ink: "#171717",
    muted: "#6B655B",
    accent: "#E04F33",
    accentAlt: "#1F5673",
    highlight: "#FFD166",
    danger: "#C62828",
    success: "#2E7D32",
    border: "#171717",
    captionBg: "#171717",
    captionText: "#FBF8F1",
    captionActive: "#FFD166",
  },
  pattern: "paper",
  typography: {
    headingFont: heading.fontFamily,
    bodyFont: hand.fontFamily,
    monoFont: mono.fontFamily,
    headingWeight: 700,
    bodyWeight: 400,
    captionWeight: 700,
  },
  captions: {
    maxWordsPerLine: 3,
    yFraction: 0.72,
    style: "pill",
  },
  motion: {
    springDamping: 14,
    springStiffness: 180,
    strokeWidth: 7,
    borderRadius: 18,
  },
  voice: {
    provider: "polly",
    defaultRate: "105%",
  },
};
