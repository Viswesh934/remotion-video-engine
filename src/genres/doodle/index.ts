import { loadFont as loadHeading } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { DEFAULT_SHORTS_SAFE_ZONE, type GenreConfig } from "../types";

const heading = loadHeading("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const mono = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

/**
 * Pure monochrome black-and-white doodle explainer genre.
 * Explicitly requested format: #000000 canvas, #FFFFFF silhouettes/arrows/type.
 */
export const doodleGenre: GenreConfig = {
  id: "doodle",
  name: "Doodle (B&W)",
  description:
    "Minimalist pure black-and-white doodle explainer with bold white icons, arrows, and monochrome captions.",
  format: {
    width: 1080,
    height: 1920,
    fps: 30,
    safeZone: DEFAULT_SHORTS_SAFE_ZONE,
  },
  palette: {
    background: "#000000",
    surface: "#111111",
    ink: "#FFFFFF",
    muted: "#A3A3A3",
    accent: "#FFFFFF",
    accentAlt: "#FFFFFF",
    highlight: "#FFFFFF",
    danger: "#FFFFFF",
    success: "#FFFFFF",
    border: "#FFFFFF",
    captionBg: "#000000",
    captionText: "#B5B5B5",
    captionActive: "#FFFFFF",
  },
  pattern: "clean",
  typography: {
    headingFont: heading.fontFamily,
    bodyFont: heading.fontFamily,
    monoFont: mono.fontFamily,
    headingWeight: 700,
    bodyWeight: 500,
    captionWeight: 700,
  },
  captions: {
    maxWordsPerLine: 7,
    yFraction: 0.74,
    style: "underline",
  },
  motion: {
    springDamping: 15,
    springStiffness: 190,
    strokeWidth: 8,
    borderRadius: 18,
  },
  voice: {
    provider: "custom",
    defaultRate: "95%",
  },
};
