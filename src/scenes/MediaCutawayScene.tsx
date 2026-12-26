import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Camera, MediaInsert, type MediaInsertProps } from "../primitives";

export interface MediaCutawaySceneProps extends MediaInsertProps {
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
}

/**
 * Drop-in meme, GIF, screenshot, or video clip beat wrapped in Camera motion.
 */
export const MediaCutawayScene: React.FC<MediaCutawaySceneProps> = ({
  durationInFrames,
  zoomFrom = 1,
  zoomTo = 1.04,
  ...mediaProps
}) => {
  const { height } = useVideoConfig();

  return (
    <Camera
      zoomFrom={zoomFrom}
      zoomTo={zoomTo}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: height * 0.08,
        }}
      >
        <MediaInsert {...mediaProps} />
      </AbsoluteFill>
    </Camera>
  );
};
