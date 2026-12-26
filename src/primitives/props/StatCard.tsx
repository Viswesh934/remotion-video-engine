import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useGenre } from "../GenreProvider";

export interface StatCardProps {
  label: string;
  from?: number;
  to: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  tone?: "accent" | "danger" | "success" | "neutral";
  countFrames?: number;
}

/**
 * Animated number counter card for economy, policy, and tech stats.
 */
export const StatCard: React.FC<StatCardProps> = ({
  label,
  from = 0,
  to,
  prefix = "",
  suffix = "",
  decimals = 0,
  tone = "accent",
  countFrames = 24,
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

  const value = interpolate(frame, [0, Math.max(1, countFrames)], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const toneColor =
    tone === "danger"
      ? genre.palette.danger
      : tone === "success"
        ? genre.palette.success
        : tone === "neutral"
          ? genre.palette.ink
          : genre.palette.accent;

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        padding: `${Math.round(width * 0.036)}px ${Math.round(width * 0.06)}px`,
        backgroundColor: genre.palette.surface,
        border: `${genre.motion.strokeWidth}px solid ${genre.palette.border}`,
        borderRadius: genre.motion.borderRadius,
        boxShadow: `10px 10px 0px ${genre.palette.ink}`,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          fontFamily: genre.typography.headingFont,
          fontWeight: genre.typography.headingWeight,
          fontSize: Math.round(width * 0.13),
          lineHeight: 1,
          color: toneColor,
        }}
      >
        {prefix}
        {value.toFixed(decimals)}
        {suffix}
      </div>
      <div
        style={{
          marginTop: Math.round(width * 0.018),
          fontFamily: genre.typography.monoFont,
          fontSize: Math.round(width * 0.03),
          textTransform: "uppercase",
          letterSpacing: 1.5,
          color: genre.palette.muted,
        }}
      >
        {label}
      </div>
    </div>
  );
};
