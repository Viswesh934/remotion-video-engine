import fs from "node:fs";
import path from "node:path";
import { filterScript, wrapSsml } from "../src/voice/filter";
import { DEFAULT_VOICE_POOL, synthesizeWithPolly } from "../src/voice/polly";
import type { TimelineBeat, VideoTimeline, WordMark } from "../src/voice/types";

const getArg = (flag: string): string | undefined => {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
};

const hasFlag = (flag: string): boolean => process.argv.includes(flag);

const pickVoice = (requested: string | undefined, slug: string): string => {
  const envVoice = process.env.POLLY_VOICE_ID;
  if (requested && requested !== "rotate") return requested;
  if (envVoice && requested !== "rotate") return envVoice;

  // Deterministic rotation between Matthew and Arthur based on slug.
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return DEFAULT_VOICE_POOL[hash % DEFAULT_VOICE_POOL.length];
};

interface InputScript {
  beats: Array<{ id: string; text: string; pauseMs?: number }>;
}

const loadBeats = (slug: string): InputScript => {
  const videoDir = path.resolve(process.cwd(), "src", "videos", slug);
  const jsonPath = path.join(videoDir, "script.json");

  if (!fs.existsSync(jsonPath)) {
    throw new Error(
      `Missing ${path.relative(process.cwd(), jsonPath)}. Create a script.json with { "beats": [{ "id": "...", "text": "..." }] }.`
    );
  }
  return JSON.parse(fs.readFileSync(jsonPath, "utf8")) as InputScript;
};

const main = async () => {
  const slug = getArg("--video") ?? "_pilot";
  const engine =
    (getArg("--engine") ?? process.env.POLLY_ENGINE ?? "neural") === "standard"
      ? "standard"
      : "neural";
  const rate = getArg("--rate") ?? process.env.POLLY_RATE ?? "105%";
  const maxChars = Number(getArg("--max-chars") ?? 1200);
  const dryRun = hasFlag("--dry-run");
  const voiceId = pickVoice(getArg("--voice"), slug);
  const region = process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION;
  const fps = 30;

  const input = loadBeats(slug);
  const report = filterScript(input.beats, { maxChars });

  console.log(`\n[voice] video=${slug} voice=${voiceId} engine=${engine} rate=${rate}`);
  console.log(
    `[filter] raw=${report.totalRawChars} chars -> spoken=${report.totalSpokenChars} chars (removed ${report.totalRemovedChars})`
  );
  console.log(
    `[budget] ${report.totalSpokenChars}/${report.maxChars} chars | est. $${report.estimatedCostUsd[engine].toFixed(5)} (${engine})`
  );

  for (const beat of report.beats) {
    console.log(`  - ${beat.id} (${beat.charCount}c): ${beat.spokenText}`);
  }

  if (report.exceedsBudget) {
    throw new Error(
      `Script exceeds budget (${report.totalSpokenChars} > ${report.maxChars}). Trim script or pass --max-chars.`
    );
  }

  if (dryRun) {
    console.log("\n[dry-run] Stopped before any AWS API call ($0).\n");
    return;
  }

  const audioOutDir = path.resolve(process.cwd(), "public", "audio", slug);
  fs.mkdirSync(audioOutDir, { recursive: true });

  const timedBeats: TimelineBeat[] = [];
  const allWords: WordMark[] = [];
  let cursorMs = 120;
  let cacheHits = 0;

  for (const beat of report.beats) {
    const rawPause =
      input.beats.find((b) => b.id === beat.id)?.pauseMs ?? 220;
    const ssml = wrapSsml(beat.ssmlText, rate);
    const result = await synthesizeWithPolly({
      ssml,
      voiceId,
      engine,
      rate,
      region,
    });

    if (result.fromCache) cacheHits += 1;

    const fileName = `${beat.id}.mp3`;
    fs.writeFileSync(path.join(audioOutDir, fileName), result.audio);

    const beatStart = cursorMs;
    const shiftedWords = result.words.map((w) => ({
      word: w.word,
      startMs: beatStart + w.startMs,
      endMs: beatStart + w.endMs,
    }));

    const beatDuration =
      result.words.length > 0
        ? result.words[result.words.length - 1].endMs + 140
        : 600;

    timedBeats.push({
      id: beat.id,
      text: beat.spokenText,
      startMs: beatStart,
      endMs: beatStart + beatDuration,
      audioSrc: `audio/${slug}/${fileName}`,
    });
    allWords.push(...shiftedWords);
    cursorMs = beatStart + beatDuration + rawPause;

    console.log(
      `  [ok] ${beat.id} -> public/audio/${slug}/${fileName} (${result.fromCache ? "cache" : "polly"}, ${result.words.length} words)`
    );
  }

  const timeline: VideoTimeline = {
    fps,
    durationMs: cursorMs + 250,
    beats: timedBeats,
    words: allWords,
  };

  const timelinePath = path.resolve(
    process.cwd(),
    "src",
    "videos",
    slug,
    "timeline.json"
  );
  fs.writeFileSync(timelinePath, JSON.stringify(timeline, null, 2), "utf8");

  console.log(
    `\n[done] Wrote ${path.relative(process.cwd(), timelinePath)} | ${cacheHits}/${report.beats.length} cache hits.\n`
  );
};

main().catch((err) => {
  console.error(`\n[error] ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
