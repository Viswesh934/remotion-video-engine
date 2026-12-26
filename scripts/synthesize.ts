import fs from "node:fs";
import path from "node:path";
import { filterScript, wrapSsml } from "../src/voice/filter";
import { DEFAULT_VOICE_POOL, synthesizeWithPolly } from "../src/voice/polly";
import {
  DEFAULT_SPEND_LIMIT_USD,
  readSpendLedger,
  recordSpend,
} from "../src/voice/spend";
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

  // Default to Matthew when no explicit voice or env var is provided.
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
  const rate = getArg("--rate") ?? process.env.POLLY_RATE ?? "90%";
  const maxChars = Number(getArg("--max-chars") ?? 1200);
  const spendLimit = Number(
    getArg("--spend-limit") ??
      process.env.POLLY_SPEND_LIMIT_USD ??
      DEFAULT_SPEND_LIMIT_USD
  );
  const allowOverLimit = hasFlag("--allow-over-limit");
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

  const ledger = readSpendLedger();
  const projectedUsd = ledger.totalUsd + report.estimatedCostUsd[engine];
  const pct = Math.min(999, (ledger.totalUsd / spendLimit) * 100);
  console.log(
    `[spend] $${ledger.totalUsd.toFixed(4)} / $${spendLimit.toFixed(2)} (${pct.toFixed(1)}%) | ${ledger.totalChars} billed chars so far`
  );
  if (projectedUsd >= spendLimit) {
    console.warn(
      `\n[warning] Local Polly spend tracker would reach $${projectedUsd.toFixed(4)} (limit: $${spendLimit.toFixed(2)}).`
    );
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

  if (projectedUsd >= spendLimit && !allowOverLimit) {
    throw new Error(
      `Stopped to avoid exceeding $${spendLimit.toFixed(2)} local spend limit. Pass --allow-over-limit to continue.`
    );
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

    if (result.fromCache) {
      cacheHits += 1;
    } else {
      recordSpend(beat.charCount, engine);
    }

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

  const updatedLedger = readSpendLedger();
  console.log(
    `\n[done] Wrote ${path.relative(process.cwd(), timelinePath)} | ${cacheHits}/${report.beats.length} cache hits | total spend: $${updatedLedger.totalUsd.toFixed(4)} / $${spendLimit.toFixed(2)}.\n`
  );
};

main().catch((err) => {
  console.error(`\n[error] ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
