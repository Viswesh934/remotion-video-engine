import {
  PollyClient,
  SynthesizeSpeechCommand,
  type Engine,
  type VoiceId,
} from "@aws-sdk/client-polly";
import { computeCacheKey, readCache, writeCache } from "./cache";
import type { WordMark } from "./types";

/** Default neutral voice for Shorts narration (override via POLLY_VOICE_ID or --voice). */
export const DEFAULT_VOICE_POOL = ["Matthew"] as const;

export interface SynthesisRequest {
  ssml: string;
  voiceId: string;
  engine: "neural" | "standard";
  rate: string;
  region?: string;
}

export interface SynthesisResult {
  audio: Buffer;
  words: WordMark[];
  cacheKey: string;
  fromCache: boolean;
}

interface PollyWordMark {
  time: number;
  type: string;
  value: string;
}

const streamToBuffer = async (body: unknown): Promise<Buffer> => {
  if (!body) {
    throw new Error("Polly returned an empty AudioStream.");
  }
  if (typeof (body as { transformToByteArray?: () => Promise<Uint8Array> }).transformToByteArray === "function") {
    const bytes = await (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray();
    return Buffer.from(bytes);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of body as AsyncIterable<Uint8Array>) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
};

const decodeXmlEntities = (value: string): string =>
  value
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const stripSsmlAndDecode = (value: string): string =>
  decodeXmlEntities(value.replace(/<[^>]+>/g, "")).trim();

const parseSpeechMarks = (raw: string): WordMark[] => {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const rawMarks: PollyWordMark[] = lines
    .map((line) => JSON.parse(line) as PollyWordMark)
    .filter((mark) => mark.type === "word")
    .map((mark) => ({ ...mark, value: stripSsmlAndDecode(mark.value) }))
    .filter((mark) => mark.value.length > 0);

  return rawMarks.map((mark, idx) => {
    const next = rawMarks[idx + 1];
    const startMs = Math.round(mark.time);
    const endMs = next ? Math.round(next.time) : startMs + 320;
    return {
      word: mark.value,
      startMs,
      endMs: Math.max(endMs, startMs + 60),
    };
  });
};

/**
 * Isolated Amazon Polly provider.
 * Uses standard AWS SDK environment configuration (AWS_PROFILE, AWS_REGION, etc.)
 * with zero hardcoded credentials, profiles, or account IDs.
 */
export const synthesizeWithPolly = async (
  req: SynthesisRequest
): Promise<SynthesisResult> => {
  const cacheKey = computeCacheKey({
    provider: "polly",
    voiceId: req.voiceId,
    engine: req.engine,
    rate: req.rate,
    ssml: req.ssml,
  });

  const cached = readCache(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const client = new PollyClient(req.region ? { region: req.region } : {});

  const audioRes = await client.send(
    new SynthesizeSpeechCommand({
      Engine: req.engine as Engine,
      OutputFormat: "mp3",
      TextType: "ssml",
      Text: req.ssml,
      VoiceId: req.voiceId as VoiceId,
    })
  );
  const audio = await streamToBuffer(audioRes.AudioStream);

  const marksRes = await client.send(
    new SynthesizeSpeechCommand({
      Engine: req.engine as Engine,
      OutputFormat: "json",
      SpeechMarkTypes: ["word"],
      TextType: "ssml",
      Text: req.ssml,
      VoiceId: req.voiceId as VoiceId,
    })
  );
  const marksBuffer = await streamToBuffer(marksRes.AudioStream);
  const words = parseSpeechMarks(marksBuffer.toString("utf8"));

  writeCache(cacheKey, audio, words);
  return { audio, words, cacheKey, fromCache: false };
};
