import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export interface SceneTransitionProps {
  durationInFrames: number;
  /** Frames for fade/slide in at start of scene */
  inFrames?: number;
  /** Frames for fade out at end of scene */
  outFrames?: number;
  children: React.ReactNode;
}

/**
 * Eliminates hard-cut blips between beats with a smooth eased
 * fade + gentle slide transition.
 */
export const SceneTransition: React.FC<SceneTransitionProps> = ({
  durationInFrames,
  inFrames = 14,
  outFrames = 12,
  children,
}) => {
  const frame = useCurrentFrame();
  const safeDur = Math.max(1, durationInFrames);

  const opacityIn =
    inFrames > 0
      ? interpolate(frame, [0, inFrames], [0, 1], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const opacityOut =
    outFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, safeDur - outFrames), safeDur],
          [1, 0],
          {
            easing: Easing.in(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )
      : 1;
  const translateY =
    inFrames > 0
      ? interpolate(frame, [0, inFrames], [18, 0], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(opacityIn, opacityOut),
        transform: `translateY(${translateY}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
