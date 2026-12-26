export interface WordMark {
  word: string;
  startMs: number;
  endMs: number;
}

export interface TimelineBeat {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
  /** Relative path under public/ (e.g. "audio/_pilot/hook.mp3") once synthesized */
  audioSrc?: string;
}

export interface VideoTimeline {
  fps: number;
  durationMs: number;
  audioSrc?: string;
  beats: TimelineBeat[];
  words: WordMark[];
}

export const msToFrames = (ms: number, fps: number): number =>
  Math.round((ms / 1000) * fps);

/**
 * Generates an even, deterministic word timeline from raw copy so you can
 * prototype Shorts before spending any AWS Polly characters.
 */
export const estimateTimeline = (
  beats: Array<{ id: string; text: string }>,
  opts: { fps?: number; wordsPerMinute?: number; pauseMs?: number } = {}
): VideoTimeline => {
  const fps = opts.fps ?? 30;
  const wpm = opts.wordsPerMinute ?? 165;
  const pauseMs = opts.pauseMs ?? 180;
  const msPerWord = Math.round(60000 / wpm);

  const words: WordMark[] = [];
  const timedBeats: TimelineBeat[] = [];
  let cursor = 120;

  for (const beat of beats) {
    const cleaned = beat.text
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const tokens = cleaned.split(/\s+/).filter(Boolean);
    const beatStart = cursor;
    for (const token of tokens) {
      words.push({ word: token, startMs: cursor, endMs: cursor + msPerWord });
      cursor += msPerWord;
    }
    timedBeats.push({
      id: beat.id,
      text: cleaned,
      startMs: beatStart,
      endMs: cursor,
    });
    cursor += pauseMs;
  }

  return {
    fps,
    durationMs: cursor + 300,
    beats: timedBeats,
    words,
  };
};
