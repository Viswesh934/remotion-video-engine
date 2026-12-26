import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useGenre } from "../GenreProvider";

export interface SpeechBubbleProps {
  text: string;
  tail?: "bottom-left" | "bottom-right" | "none";
  tone?: "default" | "accent";
  maxWidthFraction?: number;
}

/**
 * Reusable spring-animated speech bubble styled from the active genre.
 */
export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  text,
  tail = "bottom-left",
  tone = "default",
  maxWidthFraction = 0.56,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const genre = useGenre();

  const scale = spring({
    frame,
    fps,
    config: {
      damping: genre.motion.springDamping,
      stiffness: genre.motion.springStiffness,
    },
  });

  const bg = tone === "accent" ? genre.palette.accent : genre.palette.surface;
  const fg = tone === "accent" ? genre.palette.background : genre.palette.ink;
  const border = genre.palette.border;
  const sw = Math.max(3, Math.round(genre.motion.strokeWidth * 0.7));

  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        maxWidth: Math.round(width * maxWidthFraction),
        padding: `${Math.round(width * 0.022)}px ${Math.round(width * 0.032)}px`,
        backgroundColor: bg,
        color: fg,
        border: `${sw}px solid ${border}`,
        borderRadius: genre.motion.borderRadius,
        boxShadow: `6px 6px 0px ${border}`,
        fontFamily: genre.typography.bodyFont,
        fontSize: Math.round(width * 0.042),
        lineHeight: 1.18,
        textAlign: "center",
        transform: `scale(${scale})`,
      }}
    >
      {text}
      {tail !== "none" ? (
        <div
          style={{
            position: "absolute",
            bottom: -sw * 2.2,
            left: tail === "bottom-left" ? 28 : undefined,
            right: tail === "bottom-right" ? 28 : undefined,
            width: 0,
            height: 0,
            borderLeft: "14px solid transparent",
            borderRight: "14px solid transparent",
            borderTop: `${sw * 2.4}px solid ${border}`,
          }}
        />
      ) : null}
    </div>
  );
};
