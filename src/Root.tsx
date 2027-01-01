import "./index.css";
import React from "react";
import { Composition, Still } from "remotion";
import { defaultGenre } from "./genres";
import { msToFrames } from "./voice/types";
import {
  ConsistencyModels,
  consistencyModelsSchema,
} from "./videos/consistency-models";
import { ConsistencyModelsThumb } from "./videos/consistency-models/thumbnail";
import { consistencyTimeline } from "./videos/consistency-models/script";
import { HashEncodeEncrypt } from "./videos/hash-encode-encrypt";
import { HashEncodeEncryptThumb } from "./videos/hash-encode-encrypt/thumbnail";
import { hashTimeline } from "./videos/hash-encode-encrypt/script";
import { StickInkPilot, stickInkPilotSchema } from "./videos/_pilot";
import { pilotTimeline } from "./videos/_pilot/script";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ConsistencyModels"
        component={ConsistencyModels}
        durationInFrames={msToFrames(
          consistencyTimeline.durationMs,
          defaultGenre.format.fps
        )}
        fps={defaultGenre.format.fps}
        width={defaultGenre.format.width}
        height={defaultGenre.format.height}
        schema={consistencyModelsSchema}
        defaultProps={{ genreId: "editorial-paper" as const }}
      />
      <Still
        id="ConsistencyModelsThumb"
        component={ConsistencyModelsThumb}
        width={defaultGenre.format.width}
        height={defaultGenre.format.height}
      />
      <Composition
        id="HashEncodeEncrypt"
        component={HashEncodeEncrypt}
        durationInFrames={msToFrames(hashTimeline.durationMs, 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still
        id="HashEncodeEncryptThumb"
        component={HashEncodeEncryptThumb}
        width={1080}
        height={1920}
      />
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
        defaultProps={{ genreId: "stick-ink" }}
      />
    </>
  );
};
