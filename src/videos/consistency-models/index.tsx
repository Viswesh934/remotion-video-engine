import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { z } from "zod";
import { getGenre } from "../../genres";
import {
  BeatAudio,
  Camera,
  Captions,
  Frame,
  GenreProvider,
  SceneTransition,
} from "../../primitives";
import { DialogueScene, Headline } from "../../scenes";
import { msToFrames } from "../../voice/types";
import {
  CausalDiagram,
  EventualDiagram,
  StrongDiagram,
  SummaryTable,
} from "./diagrams";
import { consistencyTimeline } from "./script";

export const consistencyModelsSchema = z.object({
  genreId: z.enum(["blueprint-light", "stick-ink", "editorial-paper"]),
});

export type ConsistencyModelsProps = z.infer<typeof consistencyModelsSchema>;

const StageCenter: React.FC<{
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  children: React.ReactNode;
}> = ({ durationInFrames, zoomFrom = 0.98, zoomTo = 1.03, children }) => {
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
          paddingTop: height * 0.04,
          paddingBottom: height * 0.16,
        }}
      >
        {children}
      </AbsoluteFill>
    </Camera>
  );
};

export const ConsistencyModels: React.FC<ConsistencyModelsProps> = ({
  genreId = "editorial-paper",
}) => {
  const genre = getGenre(genreId);
  const { fps } = useVideoConfig();

  const [hookBeat, strongBeat, eventualBeat, causalBeat, summaryBeat] =
    consistencyTimeline.beats;
  const strongStart = msToFrames(strongBeat.startMs, fps);
  const eventualStart = msToFrames(eventualBeat.startMs, fps);
  const causalStart = msToFrames(causalBeat.startMs, fps);
  const summaryStart = msToFrames(summaryBeat.startMs, fps);
  const totalFrames = msToFrames(consistencyTimeline.durationMs, fps);

  // Skip the spoken model name ("Strong consistency", etc.) from subtitles
  // since it is already shown prominently in the top headline.
  const captionWords = React.useMemo(() => {
    const skipCounts: Record<string, number> = {
      [strongBeat.id]: 2,
      [eventualBeat.id]: 2,
      [causalBeat.id]: 2,
    };
    const seen = new Map<string, number>();
    return consistencyTimeline.words.filter((w) => {
      const beat = consistencyTimeline.beats.find(
        (b) => w.startMs >= b.startMs - 5 && w.startMs <= b.endMs + 20
      );
      if (!beat || !skipCounts[beat.id]) return true;
      const count = seen.get(beat.id) ?? 0;
      seen.set(beat.id, count + 1);
      return count >= skipCounts[beat.id];
    });
  }, [strongBeat.id, eventualBeat.id, causalBeat.id]);
  void hookBeat;

  return (
    <GenreProvider genre={genre}>
      <Frame>
        <Sequence durationInFrames={strongStart}>
          <SceneTransition durationInFrames={strongStart}>
            <Headline text="Why do numbers" accentText="change on refresh?" />
            <DialogueScene
              durationInFrames={strongStart}
              left={{
                pose: "point",
                fromPose: "idle",
                expression: "smug",
                accessory: "glasses",
                label: "PHONE 1",
                bubble: "100 likes",
                talking: true,
              }}
              right={{
                pose: "shocked",
                fromPose: "think",
                expression: "shocked",
                accessory: "cap",
                label: "PHONE 2",
                bubble: "101 likes!",
              }}
            />
          </SceneTransition>
        </Sequence>

        <Sequence
          from={strongStart}
          durationInFrames={eventualStart - strongStart}
        >
          <SceneTransition durationInFrames={eventualStart - strongStart}>
            <Headline text="1. Strong /" accentText="Atomic" />
            <StageCenter durationInFrames={eventualStart - strongStart}>
              <StrongDiagram durationInFrames={eventualStart - strongStart} />
            </StageCenter>
          </SceneTransition>
        </Sequence>

        <Sequence
          from={eventualStart}
          durationInFrames={causalStart - eventualStart}
        >
          <SceneTransition durationInFrames={causalStart - eventualStart}>
            <Headline text="2. Eventual" accentText="Consistency" />
            <StageCenter durationInFrames={causalStart - eventualStart}>
              <EventualDiagram durationInFrames={causalStart - eventualStart} />
            </StageCenter>
          </SceneTransition>
        </Sequence>

        <Sequence
          from={causalStart}
          durationInFrames={summaryStart - causalStart}
        >
          <SceneTransition durationInFrames={summaryStart - causalStart}>
            <Headline text="3. Causal" accentText="Consistency" />
            <StageCenter durationInFrames={summaryStart - causalStart}>
              <CausalDiagram durationInFrames={summaryStart - causalStart} />
            </StageCenter>
          </SceneTransition>
        </Sequence>

        <Sequence
          from={summaryStart}
          durationInFrames={Math.max(1, totalFrames - summaryStart)}
        >
          <SceneTransition
            durationInFrames={Math.max(1, totalFrames - summaryStart)}
            outFrames={0}
          >
            <Headline text="Pick what your app" accentText="can afford" />
            <StageCenter
              durationInFrames={Math.max(1, totalFrames - summaryStart)}
            >
              <SummaryTable />
            </StageCenter>
          </SceneTransition>
        </Sequence>

        <BeatAudio beats={consistencyTimeline.beats} />
        <Captions
          words={captionWords}
          beats={consistencyTimeline.beats}
        />
      </Frame>
    </GenreProvider>
  );
};
