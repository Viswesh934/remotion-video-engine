import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { z } from "zod";
import { getGenre } from "../../genres";
import { BeatAudio, Captions, Frame, GenreProvider } from "../../primitives";
import { DialogueScene, Headline, SoloScene, StatScene } from "../../scenes";
import { msToFrames } from "../../voice/types";
import { pilotTimeline } from "./script";

export const stickInkPilotSchema = z.object({
  genreId: z.enum(["stick-ink", "editorial-paper", "blueprint-light"]),
});

export type StickInkPilotProps = z.infer<typeof stickInkPilotSchema>;

export const StickInkPilot: React.FC<StickInkPilotProps> = ({
  genreId = "stick-ink",
}) => {
  const genre = getGenre(genreId);
  const { fps } = useVideoConfig();

  const [, twist, punch] = pilotTimeline.beats;
  const twistStart = msToFrames(twist.startMs, fps);
  const punchStart = msToFrames(punch.startMs, fps);
  const totalFrames = msToFrames(pilotTimeline.durationMs, fps);

  return (
    <GenreProvider genre={genre}>
      <Frame>
        <Headline text="Inflation in" accentText="10 seconds" />

        <Sequence durationInFrames={twistStart}>
          <DialogueScene
            durationInFrames={twistStart}
            left={{
              pose: "point",
              fromPose: "idle",
              expression: "smug",
              accessory: "tie",
              label: "BANK",
              bubble: "Brrr...",
              talking: true,
            }}
            right={{
              pose: "think",
              expression: "worried",
              accessory: "glasses",
              label: "YOU",
            }}
          />
        </Sequence>

        <Sequence from={twistStart} durationInFrames={punchStart - twistStart}>
          <StatScene
            durationInFrames={punchStart - twistStart}
            chart={{
              unit: "x",
              data: [
                { label: "2020", value: 1 },
                { label: "2023", value: 2 },
                { label: "2026", value: 3, highlight: true },
              ],
            }}
          />
        </Sequence>

        <Sequence
          from={punchStart}
          durationInFrames={Math.max(1, totalFrames - punchStart)}
        >
          <SoloScene
            durationInFrames={Math.max(1, totalFrames - punchStart)}
            shake={1.6}
            bubble="Wait... why?!"
            character={{
              pose: "shrug",
              fromPose: "shocked",
              expression: "worried",
              accessory: "glasses",
              label: "STILL BROKE",
            }}
          />
        </Sequence>

        <BeatAudio beats={pilotTimeline.beats} />
        <Captions words={pilotTimeline.words} />
      </Frame>
    </GenreProvider>
  );
};
