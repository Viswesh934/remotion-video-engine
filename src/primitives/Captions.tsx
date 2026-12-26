import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { WordMark } from "../voice/types";
import { useGenre } from "./GenreProvider";

export interface CaptionsProps {
  words: WordMark[];
  maxWordsPerLine?: number;
  yFraction?: number;
}

interface CaptionChunk {
  words: WordMark[];
  startMs: number;
  endMs: number;
}

/**
 * Word-synced kinetic subtitles sized for mobile Shorts/Reels.
 * Reads all colors, fonts, and anchor positioning from the active genre.
 */
export const Captions: React.FC<CaptionsProps> = ({
  words,
  maxWordsPerLine,
  yFraction,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const genre = useGenre();

  const perLine = maxWordsPerLine ?? genre.captions.maxWordsPerLine;
  const topFraction = yFraction ?? genre.captions.yFraction;
  const currentMs = (frame / fps) * 1000;

  const chunks = useMemo<CaptionChunk[]>(() => {
    const out: CaptionChunk[] = [];
    for (let i = 0; i < words.length; i += perLine) {
      const slice = words.slice(i, i + perLine);
      if (slice.length > 0) {
        out.push({
          words: slice,
          startMs: slice[0].startMs,
          endMs: slice[slice.length - 1].endMs,
        });
      }
    }
    return out;
  }, [words, perLine]);

  const activeChunk = chunks.find(
    (c) => currentMs >= c.startMs - 80 && currentMs <= c.endMs + 220
  );

  if (!activeChunk) return null;

  const { palette, typography, captions, format } = genre;
  const fontSize = Math.round(width * 0.058);
  const leftPad = width * format.safeZone.left;
  const rightPad = width * format.safeZone.right;

  return (
    <div
      style={{
        position: "absolute",
        top: height * topFraction,
        left: leftPad,
        right: rightPad,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: Math.round(width * 0.018),
          padding:
            captions.style === "pill"
              ? `${Math.round(height * 0.01)}px ${Math.round(width * 0.036)}px`
              : `${Math.round(height * 0.006)}px 0`,
          backgroundColor:
            captions.style === "pill" ? palette.captionBg : "transparent",
          borderRadius: genre.motion.borderRadius,
          boxShadow:
            captions.style === "pill"
              ? `6px 6px 0px ${palette.accent}`
              : "none",
        }}
      >
        {activeChunk.words.map((item, idx) => {
          const isActive =
            currentMs >= item.startMs - 40 && currentMs <= item.endMs + 60;
          return (
            <span
              key={`${item.startMs}-${idx}`}
              style={{
                fontFamily: typography.headingFont,
                fontWeight: typography.captionWeight,
                fontSize,
                lineHeight: 1.15,
                color: isActive ? palette.captionActive : palette.captionText,
                borderBottom:
                  captions.style === "underline" && isActive
                    ? `6px solid ${palette.accent}`
                    : "6px solid transparent",
                transform: isActive ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
