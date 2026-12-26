import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  Camera,
  SpeechBubble,
  StickFigure,
  type StickFigureProps,
} from "../primitives";

export interface SoloSceneProps {
  character: StickFigureProps;
  bubble?: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  shake?: number;
}

/**
 * Reusable single-character punchline or hook beat.
 */
export const SoloScene: React.FC<SoloSceneProps> = ({
  character,
  bubble,
  durationInFrames,
  zoomFrom = 1,
  zoomTo = 1.08,
  shake = 0,
}) => {
  const { height } = useVideoConfig();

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
          alignItems: "center",
          flexDirection: "column",
          gap: 24,
          paddingBottom: height * 0.08,
        }}
      >
        {bubble ? <SpeechBubble text={bubble} tail="bottom-left" tone="accent" /> : null}
        <StickFigure size={Math.round(height * 0.27)} {...character} />
      </AbsoluteFill>
    </Camera>
  );
};
