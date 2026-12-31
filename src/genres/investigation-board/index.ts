import { loadFont as loadHeading } from "@remotion/google-fonts/Oswald";
import { loadFont as loadBody } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { DEFAULT_SHORTS_SAFE_ZONE, type GenreConfig } from "../types";

const heading = loadHeading("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});
const body = loadBody("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});
const mono = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const investigationBoardGenre: GenreConfig = {
  id: "investigation-board",
  name: "Investigation Board",
  description:
    "Warm cork/manila evidence board with taped clippings, push-pins, red-marker highlights, and condensed newsroom headlines.",
  format: {
    width: 1080,
    height: 1920,
    fps: 30,
    safeZone: DEFAULT_SHORTS_SAFE_ZONE,
  },
  palette: {
    background: "#E8DCC6",
    surface: "#FBF7EE",
    ink: "#1E1B16",
    muted: "#5A5347",
    accent: "#C1272D",
    accentAlt: "#1D4E56",
    highlight: "#F2C94C",
    danger: "#B91C1C",
    success: "#1F6F4A",
    border: "#2A241C",
    captionBg: "#1E1B16",
    captionText: "#FBF7EE",
    captionActive: "#F2C94C",
  },
  pattern: "dots",
  typography: {
    headingFont: heading.fontFamily,
    bodyFont: body.fontFamily,
    monoFont: mono.fontFamily,
    headingWeight: 700,
    bodyWeight: 600,
    captionWeight: 700,
  },
  captions: {
    maxWordsPerLine: 8,
    yFraction: 0.72,
    style: "pill",
  },
  motion: {
    springDamping: 15,
    springStiffness: 170,
    strokeWidth: 4,
    borderRadius: 6,
  },
  voice: {
    provider: "polly",
    defaultRate: "90%",
  },
};
