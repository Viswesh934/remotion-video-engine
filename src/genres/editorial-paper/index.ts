import { loadFont as loadSerif } from "@remotion/google-fonts/Newsreader";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import type { GenreConfig } from "../types";

const serif = loadSerif("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const sans = loadSans("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const mono = loadMono("normal", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

export const editorialPaperGenre: GenreConfig = {
  id: "editorial-paper",
  name: "Editorial Paper",
  description:
    "Crisp newsroom cream paper for politics and economy explainers with strong serif headlines.",
  format: {
    width: 1080,
    height: 1920,
    fps: 30,
    safeZone: {
      top: 0.1,
      bottom: 0.18,
      left: 0.06,
      right: 0.12,
    },
  },
  palette: {
    background: "#F7F3EA",
    surface: "#ECE5D5",
    ink: "#1A1A1A",
    muted: "#5E5A52",
    accent: "#B83B2A",
    accentAlt: "#1D4E4F",
    danger: "#B91C1C",
    success: "#1F6F4A",
    border: "#2B2823",
    captionBg: "#F7F3EA",
    captionText: "#1A1A1A",
    captionActive: "#B83B2A",
  },
  pattern: "clean",
  typography: {
    headingFont: serif.fontFamily,
    bodyFont: sans.fontFamily,
    monoFont: mono.fontFamily,
    headingWeight: 700,
    bodyWeight: 500,
    captionWeight: 700,
  },
  captions: {
    maxWordsPerLine: 4,
    yFraction: 0.72,
    style: "underline",
  },
  motion: {
    springDamping: 18,
    springStiffness: 150,
    strokeWidth: 4,
    borderRadius: 10,
  },
  voice: {
    provider: "polly",
    defaultRate: "100%",
  },
};
