/**
 * Pure, deterministic preflight script filter.
 * Runs before any TTS API call so we never pay for markup, stage directions,
 * URLs, or accidental oversized scripts.
 */

export interface FilterOptions {
  /** Maximum allowed total spoken characters per video (default: 1200 for Shorts) */
  maxChars?: number;
}

export interface FilteredBeat {
  id: string;
  rawText: string;
  spokenText: string;
  ssmlText: string;
  charCount: number;
  removedChars: number;
}

export interface FilterReport {
  beats: FilteredBeat[];
  totalRawChars: number;
  totalSpokenChars: number;
  totalRemovedChars: number;
  estimatedCostUsd: {
    standard: number;
    neural: number;
  };
  exceedsBudget: boolean;
  maxChars: number;
}

const escapeXml = (input: string): string =>
  input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/**
 * Cleans one narration beat while preserving intentional pauses and repetitions.
 * Supported pause cues: `[pause 300ms]` or `[pause 1s]` -> SSML `<break time="..."/>`.
 */
export const filterBeatText = (rawText: string): {
  spokenText: string;
  ssmlText: string;
} => {
  // Temporarily protect explicit pause cues so stage-direction stripping keeps them.
  const pauseTokens: string[] = [];
  let text = rawText.replace(
    /\[pause\s+(\d+(?:\.\d+)?)(ms|s)\]/gi,
    (_m, amount: string, unit: string) => {
      const idx = pauseTokens.length;
      pauseTokens.push(`${amount}${unit.toLowerCase()}`);
      return ` @@PAUSE${idx}@@ `;
    }
  );

  // Strip HTML comments, URLs, markdown formatting, stage directions, and code fences.
  text = text
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[*_`~#>]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Build plain spoken text (without pause tokens) for character counting & logs.
  const spokenText = text
    .replace(/@@PAUSE\d+@@/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  // Build SSML text with escaped XML and restored <break/> tags.
  let ssmlBody = escapeXml(text);
  ssmlBody = ssmlBody.replace(/@@PAUSE(\d+)@@/g, (_m, idxStr: string) => {
    const time = pauseTokens[Number(idxStr)] ?? "250ms";
    return `<break time="${time}"/>`;
  });
  ssmlBody = ssmlBody.replace(/\s+/g, " ").trim();

  return { spokenText, ssmlText: ssmlBody };
};

export const wrapSsml = (ssmlBody: string, rate = "100%"): string => {
  const safeRate = /^\d{2,3}%$/.test(rate) ? rate : "100%";
  if (safeRate === "100%") {
    return `<speak>${ssmlBody}</speak>`;
  }
  return `<speak><prosody rate="${safeRate}">${ssmlBody}</prosody></speak>`;
};

export const filterScript = (
  beats: Array<{ id: string; text: string }>,
  options: FilterOptions = {}
): FilterReport => {
  const maxChars = options.maxChars ?? 1200;
  let totalRawChars = 0;
  let totalSpokenChars = 0;

  const filteredBeats: FilteredBeat[] = beats
    .map((beat) => {
      const { spokenText, ssmlText } = filterBeatText(beat.text);
      const rawLen = beat.text.length;
      const spokenLen = spokenText.length;
      totalRawChars += rawLen;
      totalSpokenChars += spokenLen;

      return {
        id: beat.id,
        rawText: beat.text,
        spokenText,
        ssmlText,
        charCount: spokenLen,
        removedChars: Math.max(0, rawLen - spokenLen),
      };
    })
    .filter((beat) => beat.charCount > 0);

  return {
    beats: filteredBeats,
    totalRawChars,
    totalSpokenChars,
    totalRemovedChars: Math.max(0, totalRawChars - totalSpokenChars),
    estimatedCostUsd: {
      standard: (totalSpokenChars / 1_000_000) * 4,
      neural: (totalSpokenChars / 1_000_000) * 16,
    },
    exceedsBudget: totalSpokenChars > maxChars,
    maxChars,
  };
};
