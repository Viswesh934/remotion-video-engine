import fs from "node:fs";
import path from "node:path";

const DEFAULT_LEDGER_PATH = path.resolve(
  process.cwd(),
  ".voice-cache",
  "spend.json"
);

export const DEFAULT_SPEND_LIMIT_USD = 1.0;

export interface SpendLedger {
  totalChars: number;
  totalUsd: number;
  calls: number;
  updatedAt: string;
}

export const readSpendLedger = (
  ledgerPath = DEFAULT_LEDGER_PATH
): SpendLedger => {
  if (!fs.existsSync(ledgerPath)) {
    return {
      totalChars: 0,
      totalUsd: 0,
      calls: 0,
      updatedAt: new Date().toISOString(),
    };
  }
  return JSON.parse(fs.readFileSync(ledgerPath, "utf8")) as SpendLedger;
};

export const recordSpend = (
  billedChars: number,
  engine: "neural" | "standard",
  ledgerPath = DEFAULT_LEDGER_PATH
): SpendLedger => {
  const ratePerMillion = engine === "neural" ? 16 : 4;
  const deltaUsd = (billedChars / 1_000_000) * ratePerMillion;
  const current = readSpendLedger(ledgerPath);
  const next: SpendLedger = {
    totalChars: current.totalChars + billedChars,
    totalUsd: current.totalUsd + deltaUsd,
    calls: current.calls + 1,
    updatedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  fs.writeFileSync(ledgerPath, JSON.stringify(next, null, 2), "utf8");
  return next;
};
