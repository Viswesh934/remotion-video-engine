import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { useGenre } from "../primitives";

export interface HeadlineProps {
  text: string;
  accentText?: string;
}

/**
 * Consistent safe-zone headline banner pinned near the top of a Short/Reel.
 */
export const Headline: React.FC<HeadlineProps> = ({ text, accentText }) => {
  const genre = useGenre();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        paddingTop: height * genre.format.safeZone.top,
        paddingLeft: width * genre.format.safeZone.left,
        paddingRight: width * genre.format.safeZone.right,
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          marginTop: height * 0.055,
          fontFamily: genre.typography.headingFont,
          fontWeight: genre.typography.headingWeight,
          fontSize: Math.round(width * 0.068),
          textAlign: "center",
          lineHeight: 1.08,
          color: genre.palette.ink,
        }}
      >
        {text}{" "}
        {accentText ? (
          <span style={{ color: genre.palette.accent }}>{accentText}</span>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
