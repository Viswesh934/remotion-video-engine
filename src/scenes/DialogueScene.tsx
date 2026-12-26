import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  Camera,
  SpeechBubble,
  StickFigure,
  type StickFigureProps,
} from "../primitives";

export interface DialogueSceneProps {
  left: StickFigureProps & { bubble?: string };
  right: StickFigureProps & { bubble?: string };
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  shake?: number;
}

/**
 * Reusable two-character stage with optional speech bubbles and camera motion.
 */
export const DialogueScene: React.FC<DialogueSceneProps> = ({
  left,
  right,
  durationInFrames,
  zoomFrom = 1,
  zoomTo = 1.06,
  shake = 0,
}) => {
  const { width, height } = useVideoConfig();
  const { bubble: leftBubble, ...leftProps } = left;
  const { bubble: rightBubble, ...rightProps } = right;

  return (
    <Camera
      zoomFrom={zoomFrom}
      zoomTo={zoomTo}
      shake={shake}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "flex-end",
          flexDirection: "row",
          gap: Math.round(width * 0.05),
          paddingBottom: height * 0.34,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {leftBubble ? (
            <SpeechBubble text={leftBubble} tail="bottom-left" maxWidthFraction={0.38} />
          ) : null}
          <StickFigure size={Math.round(height * 0.24)} {...leftProps} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {rightBubble ? (
            <SpeechBubble
              text={rightBubble}
              tail="bottom-right"
              tone="accent"
              maxWidthFraction={0.38}
            />
          ) : null}
          <StickFigure
            size={Math.round(height * 0.23)}
            flipX={rightProps.flipX ?? true}
            {...rightProps}
          />
        </div>
      </AbsoluteFill>
    </Camera>
  );
};
