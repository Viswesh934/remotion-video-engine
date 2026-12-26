import React from "react";
import { Html5Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { msToFrames, type TimelineBeat } from "../voice/types";

export interface BeatAudioProps {
  beats: TimelineBeat[];
  volume?: number;
}

/**
 * Plays synthesized per-beat narration locked to timeline.json offsets.
 * Skips beats without audioSrc so silent prototyping works before calling Polly.
 */
export const BeatAudio: React.FC<BeatAudioProps> = ({ beats, volume = 1 }) => {
  const { fps } = useVideoConfig();

  return (
    <>
      {beats.map((beat) => {
        if (!beat.audioSrc) return null;
        const from = msToFrames(beat.startMs, fps);
        const durationInFrames = Math.max(
          1,
          msToFrames(beat.endMs - beat.startMs, fps)
        );

        return (
          <Sequence
            key={`audio-${beat.id}`}
            from={from}
            durationInFrames={durationInFrames}
            layout="none"
          >
            <Html5Audio src={staticFile(beat.audioSrc)} volume={volume} />
          </Sequence>
        );
      })}
    </>
  );
};
