import React from "react";
import { evolvePath } from "@remotion/paths";
import { interpolate, useCurrentFrame } from "remotion";

/**
 * Pure monochrome white-on-black chunky doodle silhouettes
 * (styled after minimalist blackboard vector explainers).
 */

export const PhoneDoodle: React.FC<{ size?: number }> = ({ size = 240 }) => (
  <svg width={size} height={size * 1.45} viewBox="0 0 180 260">
    <rect x="16" y="10" width="148" height="240" rx="28" fill="#FFFFFF" />
    <rect x="66" y="24" width="48" height="10" rx="5" fill="#000000" />
    <rect x="30" y="48" width="120" height="156" rx="8" fill="#000000" />
    <circle cx="90" cy="226" r="13" fill="#000000" />
  </svg>
);

export const LaptopDoodle: React.FC<{ size?: number }> = ({ size = 280 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 280 200">
    <rect x="34" y="16" width="212" height="132" rx="16" fill="#FFFFFF" />
    <rect x="52" y="34" width="176" height="96" rx="6" fill="#000000" />
    <path
      d="M 10 154 L 270 154 L 246 184 L 34 184 Z"
      fill="#FFFFFF"
    />
    <rect x="116" y="162" width="48" height="10" rx="4" fill="#000000" />
  </svg>
);

export const LockDoodle: React.FC<{ size?: number; open?: boolean }> = ({
  size = 180,
  open = false,
}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 160 185">
    <path
      d={
        open
          ? "M 48 80 L 48 48 A 32 32 0 0 1 112 48 L 112 58"
          : "M 48 82 L 48 52 A 32 32 0 0 1 112 52 L 112 82"
      }
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={18}
      strokeLinecap="round"
    />
    <rect x="20" y="76" width="120" height="96" rx="20" fill="#FFFFFF" />
    <circle cx="80" cy="118" r="14" fill="#000000" />
    <rect x="74" y="122" width="12" height="28" rx="6" fill="#000000" />
  </svg>
);

export const KeyDoodle: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg width={size} height={size * 0.56} viewBox="0 0 200 112">
    <circle cx="50" cy="56" r="36" fill="none" stroke="#FFFFFF" strokeWidth={18} />
    <line x1="86" y1="56" x2="188" y2="56" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" />
    <line x1="146" y1="56" x2="146" y2="88" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" />
    <line x1="176" y1="56" x2="176" y2="82" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" />
  </svg>
);

export const FileDoodle: React.FC<{ size?: number; label?: string }> = ({
  size = 160,
  label,
}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 160 192">
    <path
      d="M 18 14 H 108 L 142 48 V 178 H 18 Z"
      fill="#FFFFFF"
    />
    <path d="M 108 14 V 48 H 142 Z" fill="#000000" />
    {label ? (
      <text
        x="80"
        y="122"
        textAnchor="middle"
        fill="#000000"
        fontFamily="monospace"
        fontWeight={800}
        fontSize={36}
      >
        {label}
      </text>
    ) : (
      <>
        <rect x="38" y="76" width="84" height="12" rx="6" fill="#000000" />
        <rect x="38" y="104" width="84" height="12" rx="6" fill="#000000" />
        <rect x="38" y="132" width="56" height="12" rx="6" fill="#000000" />
      </>
    )}
  </svg>
);

export const FingerprintDoodle: React.FC<{ size?: number }> = ({
  size = 190,
}) => (
  <svg width={size} height={size} viewBox="0 0 180 180" fill="none">
    <path d="M 42 92 A 48 48 0 0 1 138 92" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
    <path d="M 56 96 A 34 34 0 0 1 124 96 C 124 128 112 146 98 158" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
    <path d="M 70 96 A 20 20 0 0 1 110 96 C 110 122 100 138 82 156" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
    <path d="M 90 96 C 90 116 80 132 62 146" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
    <path d="M 32 76 A 60 60 0 0 1 148 76" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
  </svg>
);

export const ArrowDoodle: React.FC<{
  width?: number;
  startFrame?: number;
  durationFrames?: number;
  double?: boolean;
  blocked?: boolean;
}> = ({
  width = 240,
  startFrame = 6,
  durationFrames = 14,
  double = false,
  blocked = false,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationFrames)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const d = double ? "M 36 45 L 204 45" : "M 16 45 L 204 45";
  const evolved = evolvePath(progress, d);

  return (
    <svg width={width} height={90} viewBox="0 0 240 90" style={{ overflow: "visible" }}>
      <path
        d={d}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={evolved.strokeDasharray}
        strokeDashoffset={evolved.strokeDashoffset}
      />
      {progress > 0.8 ? (
        <polygon points="196,20 232,45 196,70" fill="#FFFFFF" />
      ) : null}
      {double && progress > 0.25 ? (
        <polygon points="44,20 8,45 44,70" fill="#FFFFFF" />
      ) : null}
      {blocked && progress > 0.65 ? (
        <g stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round">
          <line x1={96} y1={18} x2={144} y2={72} />
          <line x1={144} y1={18} x2={96} y2={72} />
        </g>
      ) : null}
    </svg>
  );
};
