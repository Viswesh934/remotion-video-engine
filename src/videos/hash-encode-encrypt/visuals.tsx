import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ArrowDoodle,
  FileDoodle,
  FingerprintDoodle,
  KeyDoodle,
  LaptopDoodle,
  LockDoodle,
  PhoneDoodle,
} from "../../primitives/doodle/DoodleIcons";

const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, stiffness: 190 },
  });
};

const Tag: React.FC<{ text: string; inverted?: boolean }> = ({
  text,
  inverted = false,
}) => (
  <div
    style={{
      padding: "12px 26px",
      backgroundColor: inverted ? "#FFFFFF" : "#000000",
      color: inverted ? "#000000" : "#FFFFFF",
      border: "5px solid #FFFFFF",
      borderRadius: 14,
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 700,
      fontSize: 30,
      letterSpacing: 1,
    }}
  >
    {text}
  </div>
);

/** Clean monochrome table of popular examples (shown with breathing space). */
const ExamplesTable: React.FC<{
  headers: [string, string];
  rows: Array<[string, string]>;
  delay?: number;
}> = ({ headers, rows, delay = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tableScale = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  return (
    <div
      style={{
        width: 860,
        border: "5px solid #FFFFFF",
        borderRadius: 18,
        overflow: "hidden",
        backgroundColor: "#000000",
        transform: `scale(${tableScale})`,
        transformOrigin: "top center",
      }}
    >
      <div
        style={{
          display: "flex",
          backgroundColor: "#FFFFFF",
          color: "#000000",
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: 1.5,
          padding: "12px 26px",
        }}
      >
        <div style={{ flex: 1 }}>{headers[0]}</div>
        <div style={{ flex: 1.25 }}>{headers[1]}</div>
      </div>
      {rows.map(([col1, col2], idx) => {
        const rowS = spring({
          frame: Math.max(0, frame - delay - (idx + 1) * 8),
          fps,
          config: { damping: 16, stiffness: 180 },
        });
        return (
          <div
            key={col1}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 26px",
              borderTop: "3px solid #FFFFFF",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 26,
              color: "#FFFFFF",
              opacity: rowS,
              transform: `translateY(${(1 - rowS) * 14}px)`,
            }}
          >
            <div style={{ flex: 1, fontWeight: 700 }}>{col1}</div>
            <div style={{ flex: 1.25, opacity: 0.88 }}>{col2}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Hook: Phone -> bold white arrow -> Laptop */
export const HookDoodle: React.FC = () => {
  const s1 = usePop(0);
  const s2 = usePop(10);
  const s3 = usePop(18);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 56 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
        <div style={{ transform: `scale(${s1})` }}>
          <PhoneDoodle size={210} />
        </div>
        <ArrowDoodle width={210} startFrame={6} durationFrames={14} />
        <div style={{ transform: `scale(${s2})` }}>
          <LaptopDoodle size={270} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 18, transform: `scale(${s3})` }}>
        <Tag text="REFORMAT" />
        <Tag text="LOCK" />
        <Tag text="MATCH" />
      </div>
    </div>
  );
};

/** 1. Encoding -> Reformat + popular examples table */
export const EncodeDoodle: React.FC = () => {
  const s1 = usePop(0);
  const s2 = usePop(10);
  const s3 = usePop(18);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ transform: `scale(${s1})` }}>
          <FileDoodle size={165} label="IMG" />
        </div>
        <ArrowDoodle width={200} startFrame={6} durationFrames={14} double />
        <div style={{ transform: `scale(${s2})` }}>
          <FileDoodle size={165} label="0101" />
        </div>
      </div>
      <div style={{ transform: `scale(${s3})` }}>
        <Tag text="REFORMAT • ANYONE REVERSES" inverted />
      </div>
      <ExamplesTable
        headers={["FORMAT", "COMMON USE"]}
        rows={[
          ["Base64", "Images, email, APIs"],
          ["Hex", "Colors, raw bytes"],
          ["URL / UTF-8", "Links, plain text"],
        ]}
        delay={24}
      />
    </div>
  );
};

/** 2. Encryption -> Lock + symmetric/asymmetric table */
export const EncryptDoodle: React.FC = () => {
  const frame = useCurrentFrame();
  const s1 = usePop(0);
  const s2 = usePop(10);
  const s3 = usePop(18);
  const locked = frame < 55;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ transform: `scale(${s1})` }}>
          <LockDoodle size={165} open={!locked} />
        </div>
        <ArrowDoodle width={140} startFrame={6} durationFrames={12} double />
        <div style={{ transform: `scale(${s2})` }}>
          <KeyDoodle size={165} />
        </div>
      </div>
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: 38,
          color: "#FFFFFF",
          letterSpacing: 4,
          padding: "10px 28px",
          border: "5px solid #FFFFFF",
          borderRadius: 14,
          transform: `scale(${s3})`,
        }}
      >
        {locked ? "x#9!k@2$z" : "HELLO"}
      </div>
      <div style={{ transform: `scale(${s3})` }}>
        <Tag text="LOCK • ONLY THE KEY OPENS IT" inverted />
      </div>
      <ExamplesTable
        headers={["TYPE", "FAMOUS ONES"]}
        rows={[
          ["Symmetric (1 key)", "AES, ChaCha20"],
          ["Asymmetric (2 keys)", "RSA, ECC"],
        ]}
        delay={26}
      />
    </div>
  );
};

/** 3. Hashing -> One-way match + popular examples table */
export const HashDoodle: React.FC = () => {
  const s1 = usePop(0);
  const s2 = usePop(12);
  const s3 = usePop(22);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ transform: `scale(${s1})` }}>
          <Tag text="pass123" />
        </div>
        <ArrowDoodle width={165} startFrame={6} durationFrames={14} />
        <div style={{ transform: `scale(${s2})` }}>
          <FingerprintDoodle size={160} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${s3})` }}>
        <Tag text="a8f3...91c2" />
        <ArrowDoodle width={140} startFrame={20} durationFrames={12} blocked />
      </div>
      <div style={{ transform: `scale(${s3})` }}>
        <Tag text="ONE-WAY MATCH • COMPARE CODES" inverted />
      </div>
      <ExamplesTable
        headers={["ALGORITHM", "COMMON USE"]}
        rows={[
          ["SHA-256", "Files, integrity"],
          ["bcrypt", "Passwords"],
          ["Argon2", "Passwords (modern)"],
        ]}
        delay={26}
      />
    </div>
  );
};

/** Summary: Minimal 3-row pure white-on-black table with user's exact cues */
export const SummaryDoodle: React.FC = () => {
  const rows = [
    { name: "ENCODING", cue: "Reformat", ex: "Base64 • URL" },
    { name: "ENCRYPTION", cue: "Lock", ex: "AES • RSA" },
    { name: "HASHING", cue: "One-way match", ex: "SHA-256 • bcrypt" },
  ];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, width: 880 }}>
      {rows.map((r, i) => {
        const s = spring({
          frame: Math.max(0, frame - i * 8),
          fps,
          config: { damping: 14, stiffness: 180 },
        });
        return (
          <div
            key={r.name}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "28px 36px",
              border: "6px solid #FFFFFF",
              borderRadius: 20,
              backgroundColor: i === 2 ? "#FFFFFF" : "#000000",
              color: i === 2 ? "#000000" : "#FFFFFF",
              transform: `scale(${s})`,
            }}
          >
            <div>
              <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1 }}>
                {r.name}
              </div>
              <div style={{ fontSize: 30, marginTop: 8, opacity: 0.85 }}>
                {r.cue}
              </div>
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: 26,
              }}
            >
              {r.ex}
            </div>
          </div>
        );
      })}
    </div>
  );
};
