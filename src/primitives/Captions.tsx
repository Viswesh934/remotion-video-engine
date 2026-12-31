import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { TimelineBeat, WordMark } from "../voice/types";
import { useGenre } from "./GenreProvider";

export interface CaptionsProps {
  words: WordMark[];
  /** Optional beats to keep subtitles strictly inside each beat's visual window */
  beats?: TimelineBeat[];
  maxWordsPerLine?: number;
  yFraction?: number;
}

interface CaptionChunk {
  words: WordMark[];
  startMs: number;
  endMs: number;
}

const decodeXmlEntities = (value: string): string =>
  value
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const stripSsmlAndDecode = (value: string): string =>
  decodeXmlEntities(value.replace(/<[^>]+>/g, "")).trim();

const findBeatIndex = (ms: number, beats?: TimelineBeat[]): number => {
  if (!beats || beats.length === 0) return -1;
  return beats.findIndex((b) => ms >= b.startMs - 5 && ms <= b.endMs + 20);
};

const normalizeToken = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Polly word SpeechMarks strip trailing punctuation (.,?!:).
 * This restores punctuation directly from each beat's spoken text.
 */
const restorePunctuation = (
  words: WordMark[],
  beats?: TimelineBeat[]
): WordMark[] => {
  if (!beats || beats.length === 0) return words;

  const beatTokens = new Map<string, string[]>();
  const beatCursor = new Map<string, number>();

  for (const beat of beats) {
    beatTokens.set(
      beat.id,
      beat.text.trim().split(/\s+/).filter(Boolean)
    );
    beatCursor.set(beat.id, 0);
  }

  return words.map((w) => {
    const cleaned = stripSsmlAndDecode(w.word);
    if (!cleaned) return { ...w, word: "" };

    const beatIdx = findBeatIndex(w.startMs, beats);
    if (beatIdx === -1) return { ...w, word: cleaned };

    const beat = beats[beatIdx];
    const tokens = beatTokens.get(beat.id) ?? [];
    let cursor = beatCursor.get(beat.id) ?? 0;
    const targetNorm = normalizeToken(cleaned);

    // Search forward a small window to align cleanly even if Polly splits/skips a token.
    for (let look = cursor; look < Math.min(cursor + 4, tokens.length); look += 1) {
      if (normalizeToken(tokens[look]) === targetNorm) {
        cursor = look + 1;
        beatCursor.set(beat.id, cursor);
        return { ...w, word: tokens[look] };
      }
    }

    return { ...w, word: cleaned };
  });
};

/**
 * Movie-style phrase subtitles strictly synchronized to audio & beat boundaries.
 * Never leaks the next beat's words onto the previous visual.
 */
export const Captions: React.FC<CaptionsProps> = ({
  words,
  beats,
  maxWordsPerLine,
  yFraction,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const genre = useGenre();

  const perChunk = maxWordsPerLine ?? genre.captions.maxWordsPerLine;
  const topFraction = yFraction ?? genre.captions.yFraction;
  const currentMs = (frame / fps) * 1000;

  const chunks = useMemo<CaptionChunk[]>(() => {
    const punctuated = restorePunctuation(words, beats);
    const out: CaptionChunk[] = [];
    let current: WordMark[] = [];
    let currentBeatIdx = -1;

    const flush = () => {
      if (current.length === 0) return;
      out.push({
        words: current,
        startMs: current[0].startMs,
        endMs: current[current.length - 1].endMs,
      });
      current = [];
    };

    for (let i = 0; i < punctuated.length; i += 1) {
      const cleanedWord = punctuated[i];
      if (!cleanedWord.word) continue;

      const beatIdx = findBeatIndex(cleanedWord.startMs, beats);
      const prev = current[current.length - 1];

      // Always flush when crossing into a new beat so subtitles stay locked to the visual.
      if (prev && beatIdx !== currentBeatIdx) {
        flush();
      } else if (
        prev &&
        (cleanedWord.startMs - prev.endMs >= 260 ||
          /[.?!]$/.test(prev.word) ||
          current.length >= perChunk)
      ) {
        flush();
      }

      currentBeatIdx = beatIdx;
      current.push(cleanedWord);
    }
    flush();
    return out;
  }, [words, beats, perChunk]);

  const activeChunk = chunks.find(
    (c) => currentMs >= c.startMs && currentMs <= c.endMs + 140
  );

  if (!activeChunk) return null;

  const { palette, typography, captions, format } = genre;
  const fontSize = Math.round(Math.min(width, height) * 0.044);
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
          rowGap: 6,
          columnGap: Math.round(width * 0.013),
          maxWidth: width - leftPad - rightPad,
          padding:
            captions.style === "pill"
              ? `${Math.round(height * 0.011)}px ${Math.round(width * 0.032)}px`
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
            currentMs >= item.startMs && currentMs <= item.endMs + 40;
          return (
            <span
              key={`${item.startMs}-${idx}`}
              style={{
                fontFamily: typography.headingFont,
                fontWeight: typography.captionWeight,
                fontSize,
                lineHeight: 1.25,
                color: isActive ? palette.captionActive : palette.captionText,
                borderBottom:
                  captions.style === "underline" && isActive
                    ? `5px solid ${palette.accent}`
                    : "5px solid transparent",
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
