import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { useGenre } from "../GenreProvider";

export type StickPose =
  | "idle"
  | "point"
  | "explain"
  | "shrug"
  | "celebrate"
  | "think"
  | "shocked"
  | "walk";

export type StickExpression =
  | "neutral"
  | "happy"
  | "shocked"
  | "angry"
  | "smug"
  | "worried";

export type StickAccessory = "none" | "tie" | "glasses" | "cap" | "crown";

interface LimbAngles {
  upper: number;
  lower: number;
}

interface PoseData {
  torsoLean: number;
  headTilt: number;
  leftArm: LimbAngles;
  rightArm: LimbAngles;
  leftLeg: LimbAngles;
  rightLeg: LimbAngles;
}

const POSES: Record<StickPose, PoseData> = {
  idle: {
    torsoLean: 0,
    headTilt: 0,
    leftArm: { upper: 22, lower: 12 },
    rightArm: { upper: -22, lower: -12 },
    leftLeg: { upper: 12, lower: -2 },
    rightLeg: { upper: -12, lower: 2 },
  },
  point: {
    torsoLean: 4,
    headTilt: -4,
    leftArm: { upper: 28, lower: 18 },
    rightArm: { upper: -88, lower: -8 },
    leftLeg: { upper: 14, lower: 0 },
    rightLeg: { upper: -16, lower: 4 },
  },
  explain: {
    torsoLean: 2,
    headTilt: 3,
    leftArm: { upper: 52, lower: -38 },
    rightArm: { upper: -56, lower: 40 },
    leftLeg: { upper: 12, lower: -2 },
    rightLeg: { upper: -14, lower: 2 },
  },
  shrug: {
    torsoLean: 0,
    headTilt: 6,
    leftArm: { upper: 75, lower: -85 },
    rightArm: { upper: -75, lower: 85 },
    leftLeg: { upper: 14, lower: 0 },
    rightLeg: { upper: -14, lower: 0 },
  },
  celebrate: {
    torsoLean: -2,
    headTilt: -6,
    leftArm: { upper: 142, lower: -14 },
    rightArm: { upper: -142, lower: 14 },
    leftLeg: { upper: 20, lower: -8 },
    rightLeg: { upper: -20, lower: 8 },
  },
  think: {
    torsoLean: -3,
    headTilt: 9,
    leftArm: { upper: 36, lower: -72 },
    rightArm: { upper: -18, lower: -135 },
    leftLeg: { upper: 10, lower: -2 },
    rightLeg: { upper: -12, lower: 2 },
  },
  shocked: {
    torsoLean: -8,
    headTilt: -8,
    leftArm: { upper: 112, lower: -42 },
    rightArm: { upper: -112, lower: 42 },
    leftLeg: { upper: 22, lower: -12 },
    rightLeg: { upper: -18, lower: 10 },
  },
  walk: {
    torsoLean: 8,
    headTilt: -2,
    leftArm: { upper: 34, lower: -20 },
    rightArm: { upper: -34, lower: -20 },
    leftLeg: { upper: 30, lower: -18 },
    rightLeg: { upper: -30, lower: -10 },
  },
};

export interface StickFigureProps {
  pose?: StickPose;
  /** Optional starting pose to smoothly tween into `pose` over `transitionFrames` */
  fromPose?: StickPose;
  transitionFrames?: number;
  expression?: StickExpression;
  accessory?: StickAccessory;
  /** Render height in pixels */
  size?: number;
  /** Highlight stroke or accent override */
  accentColor?: string;
  strokeColor?: string;
  /** Animate subtle breathing / walk cycle / talking mouth */
  talking?: boolean;
  flipX?: boolean;
  label?: string;
}

const blendAngles = (a: LimbAngles, b: LimbAngles, t: number): LimbAngles => ({
  upper: a.upper + (b.upper - a.upper) * t,
  lower: a.lower + (b.lower - a.lower) * t,
});

const blendPose = (from: PoseData, to: PoseData, t: number): PoseData => ({
  torsoLean: from.torsoLean + (to.torsoLean - from.torsoLean) * t,
  headTilt: from.headTilt + (to.headTilt - from.headTilt) * t,
  leftArm: blendAngles(from.leftArm, to.leftArm, t),
  rightArm: blendAngles(from.rightArm, to.rightArm, t),
  leftLeg: blendAngles(from.leftLeg, to.leftLeg, t),
  rightLeg: blendAngles(from.rightLeg, to.rightLeg, t),
});

const renderExpression = (
  expression: StickExpression,
  ink: string,
  sw: number,
  mouthOpen: number
) => {
  const eyeR = 3.2;
  const mouthY = 12;

  return (
    <g>
      {/* Eyes */}
      {expression === "shocked" ? (
        <>
          <circle cx={-9} cy={-4} r={5} fill="none" stroke={ink} strokeWidth={sw * 0.6} />
          <circle cx={9} cy={-4} r={5} fill="none" stroke={ink} strokeWidth={sw * 0.6} />
          <circle cx={-9} cy={-4} r={1.8} fill={ink} />
          <circle cx={9} cy={-4} r={1.8} fill={ink} />
        </>
      ) : (
        <>
          <circle cx={-9} cy={-3} r={eyeR} fill={ink} />
          <circle cx={9} cy={-3} r={eyeR} fill={ink} />
        </>
      )}

      {/* Brows */}
      {expression === "angry" ? (
        <>
          <line x1={-16} y1={-14} x2={-4} y2={-9} stroke={ink} strokeWidth={sw * 0.65} strokeLinecap="round" />
          <line x1={16} y1={-14} x2={4} y2={-9} stroke={ink} strokeWidth={sw * 0.65} strokeLinecap="round" />
        </>
      ) : expression === "worried" ? (
        <>
          <line x1={-16} y1={-9} x2={-4} y2={-14} stroke={ink} strokeWidth={sw * 0.6} strokeLinecap="round" />
          <line x1={16} y1={-9} x2={4} y2={-14} stroke={ink} strokeWidth={sw * 0.6} strokeLinecap="round" />
        </>
      ) : expression === "smug" ? (
        <line x1={4} y1={-12} x2={16} y2={-15} stroke={ink} strokeWidth={sw * 0.6} strokeLinecap="round" />
      ) : null}

      {/* Mouth */}
      {mouthOpen > 0.35 ? (
        <ellipse
          cx={0}
          cy={mouthY}
          rx={6}
          ry={3 + mouthOpen * 4}
          fill={ink}
        />
      ) : expression === "happy" ? (
        <path
          d={`M -11 ${mouthY - 2} Q 0 ${mouthY + 10} 11 ${mouthY - 2}`}
          fill="none"
          stroke={ink}
          strokeWidth={sw * 0.65}
          strokeLinecap="round"
        />
      ) : expression === "shocked" ? (
        <circle cx={0} cy={mouthY} r={5.5} fill={ink} />
      ) : expression === "angry" || expression === "worried" ? (
        <path
          d={`M -9 ${mouthY + 4} Q 0 ${mouthY - 4} 9 ${mouthY + 4}`}
          fill="none"
          stroke={ink}
          strokeWidth={sw * 0.65}
          strokeLinecap="round"
        />
      ) : expression === "smug" ? (
        <path
          d={`M -7 ${mouthY + 1} Q 2 ${mouthY + 4} 10 ${mouthY - 3}`}
          fill="none"
          stroke={ink}
          strokeWidth={sw * 0.65}
          strokeLinecap="round"
        />
      ) : (
        <line
          x1={-7}
          y1={mouthY}
          x2={7}
          y2={mouthY}
          stroke={ink}
          strokeWidth={sw * 0.65}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

/**
 * Hierarchical articulated 2D stick-figure rig.
 * Inherits ink, accent, and stroke feel from the active genre.
 */
export const StickFigure: React.FC<StickFigureProps> = ({
  pose = "idle",
  fromPose,
  transitionFrames = 10,
  expression = "neutral",
  accessory = "none",
  size = 420,
  accentColor,
  strokeColor,
  talking = false,
  flipX = false,
  label,
}) => {
  const frame = useCurrentFrame();
  const genre = useGenre();

  const ink = strokeColor ?? genre.palette.ink;
  const accent = accentColor ?? genre.palette.accent;
  const sw = Math.max(4, genre.motion.strokeWidth * 0.9);

  const tweenT = fromPose
    ? interpolate(frame, [0, Math.max(1, transitionFrames)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const base = fromPose
    ? blendPose(POSES[fromPose], POSES[pose], tweenT)
    : POSES[pose];
  const breathe = Math.sin(frame / 14) * 2.2;
  const walkSwing = pose === "walk" ? Math.sin(frame / 5) * 32 : 0;
  const mouthOpen = talking ? Math.abs(Math.sin(frame * 0.55)) : 0;

  const upperArm = 52;
  const lowerArm = 46;
  const upperLeg = 62;
  const lowerLeg = 58;

  const renderLimb = (
    x: number,
    y: number,
    upperAngle: number,
    lowerAngle: number,
    len1: number,
    len2: number
  ) => (
    <g transform={`translate(${x}, ${y}) rotate(${upperAngle})`}>
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={len1}
        stroke={ink}
        strokeWidth={sw}
        strokeLinecap="round"
      />
      <g transform={`translate(0, ${len1}) rotate(${lowerAngle})`}>
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={len2}
          stroke={ink}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      </g>
    </g>
  );

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <svg
        width={size * 0.72}
        height={size}
        viewBox="-110 -40 220 310"
        style={{
          overflow: "visible",
          transform: flipX ? "scaleX(-1)" : undefined,
        }}
      >
        {/* Ground shadow */}
        <ellipse
          cx={0}
          cy={256}
          rx={52}
          ry={8}
          fill={ink}
          opacity={0.12}
        />

        {/* Pelvis / Torso group */}
        <g transform={`translate(0, ${132 + breathe}) rotate(${base.torsoLean})`}>
          {/* Legs */}
          {renderLimb(0, 0, base.leftLeg.upper + walkSwing, base.leftLeg.lower, upperLeg, lowerLeg)}
          {renderLimb(0, 0, base.rightLeg.upper - walkSwing, base.rightLeg.lower, upperLeg, lowerLeg)}

          {/* Spine */}
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-86}
            stroke={ink}
            strokeWidth={sw}
            strokeLinecap="round"
          />

          {/* Tie accessory */}
          {accessory === "tie" ? (
            <polygon
              points="0,-78 -7,-66 -10,-28 0,-16 10,-28 7,-66"
              fill={accent}
              stroke={ink}
              strokeWidth={sw * 0.45}
              strokeLinejoin="round"
            />
          ) : null}

          {/* Arms */}
          {renderLimb(0, -78, base.leftArm.upper - walkSwing * 0.7, base.leftArm.lower, upperArm, lowerArm)}
          {renderLimb(0, -78, base.rightArm.upper + walkSwing * 0.7, base.rightArm.lower, upperArm, lowerArm)}

          {/* Head */}
          <g transform={`translate(0, -118) rotate(${base.headTilt})`}>
            <circle
              cx={0}
              cy={0}
              r={31}
              fill={genre.palette.background}
              stroke={ink}
              strokeWidth={sw}
            />
            {renderExpression(expression, ink, sw, mouthOpen)}

            {accessory === "glasses" ? (
              <g>
                <rect x={-21} y={-11} width={17} height={14} rx={3} fill="none" stroke={ink} strokeWidth={sw * 0.55} />
                <rect x={4} y={-11} width={17} height={14} rx={3} fill="none" stroke={ink} strokeWidth={sw * 0.55} />
                <line x1={-4} y1={-5} x2={4} y2={-5} stroke={ink} strokeWidth={sw * 0.55} />
              </g>
            ) : null}

            {accessory === "crown" ? (
              <polygon
                points="-22,-28 -20,-52 -8,-38 0,-56 8,-38 20,-52 22,-28"
                fill={genre.palette.highlight}
                stroke={ink}
                strokeWidth={sw * 0.5}
                strokeLinejoin="round"
              />
            ) : null}

            {accessory === "cap" ? (
              <g>
                <path
                  d="M -29 -14 Q 0 -46 29 -14 Z"
                  fill={accent}
                  stroke={ink}
                  strokeWidth={sw * 0.5}
                />
                <line
                  x1={0}
                  y1={-14}
                  x2={42}
                  y2={-11}
                  stroke={ink}
                  strokeWidth={sw * 0.7}
                  strokeLinecap="round"
                />
              </g>
            ) : null}
          </g>
        </g>
      </svg>

      {label ? (
        <div
          style={{
            marginTop: -6,
            padding: "4px 14px",
            backgroundColor: accent,
            color: genre.palette.background,
            fontFamily: genre.typography.headingFont,
            fontWeight: 700,
            fontSize: Math.max(16, Math.round(size * 0.055)),
            borderRadius: 999,
            border: `3px solid ${ink}`,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
