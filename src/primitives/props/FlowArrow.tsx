import React from "react";
import { evolvePath } from "@remotion/paths";
import { interpolate, useCurrentFrame } from "remotion";
import { useGenre } from "../GenreProvider";

export interface FlowArrowProps {
  /** SVG path string, e.g. "M 0 40 Q 90 -10 180 40" */
  d?: string;
  width?: number;
  height?: number;
  drawFrames?: number;
  color?: string;
  dashed?: boolean;
}

/**
 * Draw-on SVG flow arrow for money flow, policy links, or tech diagrams.
 */
export const FlowArrow: React.FC<FlowArrowProps> = ({
  d = "M 10 50 Q 100 5 190 50",
  width = 220,
  height = 90,
  drawFrames = 16,
  color,
  dashed = false,
}) => {
  const frame = useCurrentFrame();
  const genre = useGenre();
  const stroke = color ?? genre.palette.accent;
  const sw = Math.max(4, genre.motion.strokeWidth * 0.8);

  const progress = interpolate(frame, [0, Math.max(1, drawFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const evolved = evolvePath(progress, d);

  return (
    <svg width={width} height={height} viewBox="0 0 210 90" style={{ overflow: "visible" }}>
      <defs>
        <marker
          id="flow-arrow-head"
          markerWidth="10"
          markerHeight="10"
          refX="6"
          refY="5"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill={stroke} />
        </marker>
      </defs>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeDasharray={dashed ? "10 10" : evolved.strokeDasharray}
        strokeDashoffset={evolved.strokeDashoffset}
        markerEnd={progress > 0.85 ? "url(#flow-arrow-head)" : undefined}
      />
    </svg>
  );
};
