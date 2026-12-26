import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { WordMark } from "./types";

const DEFAULT_CACHE_DIR = path.resolve(process.cwd(), ".voice-cache");

export interface CacheKeyInput {
  provider: string;
  voiceId: string;
  engine: string;
  rate: string;
  ssml: string;
}

export interface CachedSynthesis {
  audio: Buffer;
  words: WordMark[];
  cacheKey: string;
}

export const computeCacheKey = (input: CacheKeyInput): string => {
  const payload = JSON.stringify({
    provider: input.provider,
    voiceId: input.voiceId,
    engine: input.engine,
    rate: input.rate,
    ssml: input.ssml,
  });
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 24);
};

export const readCache = (
  cacheKey: string,
  cacheDir = DEFAULT_CACHE_DIR
): CachedSynthesis | null => {
  const audioPath = path.join(cacheDir, `${cacheKey}.mp3`);
  const marksPath = path.join(cacheDir, `${cacheKey}.words.json`);

  if (!fs.existsSync(audioPath) || !fs.existsSync(marksPath)) {
    return null;
  }

  const audio = fs.readFileSync(audioPath);
  const words = JSON.parse(fs.readFileSync(marksPath, "utf8")) as WordMark[];
  return { audio, words, cacheKey };
};

export const writeCache = (
  cacheKey: string,
  audio: Buffer,
  words: WordMark[],
  cacheDir = DEFAULT_CACHE_DIR
): void => {
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(path.join(cacheDir, `${cacheKey}.mp3`), audio);
  fs.writeFileSync(
    path.join(cacheDir, `${cacheKey}.words.json`),
    JSON.stringify(words, null, 2),
    "utf8"
  );
};
