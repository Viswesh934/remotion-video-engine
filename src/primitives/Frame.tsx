import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { useGenre } from "./GenreProvider";

export interface FrameProps {
  children: React.ReactNode;
  debugSafeZone?: boolean;
}

/**
 * Ratio-aware canvas that paints the active genre's background texture
 * and optionally visualizes mobile Shorts/Reels safe margins.
 */
export const Frame: React.FC<FrameProps> = ({
  children,
  debugSafeZone = false,
}) => {
  const genre = useGenre();
  const { width, height } = useVideoConfig();
  const { palette, pattern, format } = genre;

  const patternStyle: React.CSSProperties =
    pattern === "grid"
      ? {
          backgroundImage: `linear-gradient(to right, rgba(20,40,60,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,40,60,0.08) 1px, transparent 1px)`,
          backgroundSize: `${Math.round(width * 0.045)}px ${Math.round(width * 0.045)}px`,
        }
      : pattern === "dots"
        ? {
            backgroundImage: `radial-gradient(rgba(23,23,23,0.14) 2px, transparent 2px)`,
            backgroundSize: `${Math.round(width * 0.04)}px ${Math.round(width * 0.04)}px`,
          }
        : pattern === "paper"
          ? {
              backgroundImage: `radial-gradient(rgba(23,23,23,0.05) 1px, transparent 0), linear-gradient(to bottom, rgba(255,255,255,0.45), rgba(235,226,208,0.3))`,
              backgroundSize: `26px 26px, 100% 100%`,
            }
          : {};

  const sz = format.safeZone;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.background,
        color: palette.ink,
        fontFamily: genre.typography.bodyFont,
        overflow: "hidden",
        ...patternStyle,
      }}
    >
      {children}

      {debugSafeZone ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              top: height * sz.top,
              bottom: height * sz.bottom,
              left: width * sz.left,
              right: width * sz.right,
              border: `3px dashed ${palette.accent}`,
              opacity: 0.6,
              borderRadius: 12,
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
