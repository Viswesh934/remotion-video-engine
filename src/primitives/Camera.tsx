import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export interface CameraProps {
  children: React.ReactNode;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  durationInFrames: number;
  /** Deterministic micro-shake intensity in pixels */
  shake?: number;
}

/**
 * Deterministic camera rig for smooth push-ins, pans, and impact shakes.
 */
export const Camera: React.FC<CameraProps> = ({
  children,
  zoomFrom = 1,
  zoomTo = 1,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = 0,
  durationInFrames,
  shake = 0,
}) => {
  const frame = useCurrentFrame();
  const safeDuration = Math.max(durationInFrames, 1);

  const scale = interpolate(frame, [0, safeDuration], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, safeDuration], [panXFrom, panXTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(frame, [0, safeDuration], [panYFrom, panYTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shakeX = shake > 0 ? Math.sin(frame * 2.9) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.7) * shake : 0;

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx + shakeX}px, ${ty + shakeY}px) scale(${scale})`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
