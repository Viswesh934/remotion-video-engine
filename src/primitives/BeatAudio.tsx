import React from "react";
import {
  Html5Audio,
  interpolate,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { msToFrames, type TimelineBeat } from "../voice/types";

export interface BeatAudioProps {
  beats: TimelineBeat[];
  volume?: number;
  /** Soft fade-in/out frames to prevent hard audio clicks/pops between beats */
  fadeInFrames?: number;
  fadeOutFrames?: number;
}

/**
 * Plays synthesized per-beat narration locked to timeline.json offsets.
 * Includes gentle edge fades and skips beats without audioSrc for silent prototyping.
 */
export const BeatAudio: React.FC<BeatAudioProps> = ({
  beats,
  volume = 1,
  fadeInFrames = 3,
  fadeOutFrames = 5,
}) => {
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
            <Html5Audio
              src={staticFile(beat.audioSrc)}
              volume={(f) => {
                const fadeIn =
                  fadeInFrames > 0
                    ? interpolate(f, [0, fadeInFrames], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      })
                    : 1;
                const fadeOut =
                  fadeOutFrames > 0
                    ? interpolate(
                        f,
                        [
                          Math.max(0, durationInFrames - fadeOutFrames),
                          durationInFrames,
                        ],
                        [1, 0],
                        {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        }
                      )
                    : 1;
                return volume * Math.min(fadeIn, fadeOut);
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
