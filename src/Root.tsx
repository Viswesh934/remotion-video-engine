import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { defaultGenre } from "./genres";
import { msToFrames } from "./voice/types";
import { StickInkPilot, stickInkPilotSchema } from "./videos/_pilot";
import { pilotTimeline } from "./videos/_pilot/script";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StickInkPilot"
        component={StickInkPilot}
        durationInFrames={msToFrames(
          pilotTimeline.durationMs,
          defaultGenre.format.fps
        )}
        fps={defaultGenre.format.fps}
        width={defaultGenre.format.width}
        height={defaultGenre.format.height}
        schema={stickInkPilotSchema}
        defaultProps={{ genreId: "stick-ink" as const }}
      />
    </>
  );
};
