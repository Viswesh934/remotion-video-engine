import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useGenre } from "../GenreProvider";

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

export interface SimpleBarChartProps {
  data: BarDatum[];
  unit?: string;
  growFrames?: number;
  widthFraction?: number;
  heightFraction?: number;
}

/**
 * Clean animated vertical bar chart tailored for Shorts/Reels.
 */
export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({
  data,
  unit = "",
  growFrames = 22,
  widthFraction = 0.78,
  heightFraction = 0.28,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const genre = useGenre();

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const progress = interpolate(frame, [0, Math.max(1, growFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const chartW = Math.round(width * widthFraction);
  const chartH = Math.round(height * heightFraction);
  const sw = Math.max(3, Math.round(genre.motion.strokeWidth * 0.7));

  return (
    <div
      style={{
        width: chartW,
        padding: `${Math.round(width * 0.035)}px`,
        backgroundColor: genre.palette.surface,
        border: `${genre.motion.strokeWidth}px solid ${genre.palette.border}`,
        borderRadius: genre.motion.borderRadius,
        boxShadow: `10px 10px 0px ${genre.palette.ink}`,
      }}
    >
      <div
        style={{
          height: chartH,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-around",
          gap: Math.round(width * 0.03),
          borderBottom: `${sw}px solid ${genre.palette.ink}`,
          paddingBottom: 4,
        }}
      >
        {data.map((item, idx) => {
          const barPct = (item.value / maxValue) * progress;
          const barH = Math.max(6, Math.round(barPct * chartH * 0.8));
          const fill = item.highlight
            ? genre.palette.accent
            : genre.palette.accentAlt;

          return (
            <div
              key={`${item.label}-${idx}`}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  fontFamily: genre.typography.monoFont,
                  fontWeight: 600,
                  fontSize: Math.round(width * 0.03),
                  color: genre.palette.ink,
                }}
              >
                {Math.round(item.value * progress)}
                {unit}
              </div>
              <div
                style={{
                  width: "100%",
                  height: barH,
                  backgroundColor: fill,
                  border: `${sw}px solid ${genre.palette.border}`,
                  borderBottom: "none",
                  borderRadius: "10px 10px 0 0",
                }}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-around",
          gap: Math.round(width * 0.03),
          marginTop: 12,
        }}
      >
        {data.map((item, idx) => (
          <div
            key={`lbl-${item.label}-${idx}`}
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: genre.typography.headingFont,
              fontWeight: 700,
              fontSize: Math.round(width * 0.03),
              color: genre.palette.ink,
            }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};
