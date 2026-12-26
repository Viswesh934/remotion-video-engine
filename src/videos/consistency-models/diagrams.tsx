import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useGenre } from "../../primitives";

interface NodeProps {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  tone?: "default" | "accent" | "alt" | "danger" | "success";
  delay?: number;
  w?: number;
  h?: number;
}

const Node: React.FC<NodeProps> = ({
  x,
  y,
  label,
  sublabel,
  tone = "default",
  delay = 0,
  w = 320,
  h = 138,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const genre = useGenre();

  const scale = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {
      damping: genre.motion.springDamping,
      stiffness: genre.motion.springStiffness,
    },
  });

  const fill =
    tone === "accent"
      ? genre.palette.accent
      : tone === "alt"
        ? genre.palette.accentAlt
        : tone === "danger"
          ? genre.palette.danger
          : tone === "success"
            ? genre.palette.success
            : genre.palette.surface;

  const textColor =
    tone === "default" ? genre.palette.ink : genre.palette.background;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect
        x={-w / 2 + 8}
        y={-h / 2 + 8}
        width={w}
        height={h}
        rx={genre.motion.borderRadius}
        fill={genre.palette.ink}
        opacity={0.92}
      />
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={genre.motion.borderRadius}
        fill={fill}
        stroke={genre.palette.border}
        strokeWidth={6}
      />
      <text
        y={sublabel ? -10 : 12}
        textAnchor="middle"
        fill={textColor}
        fontFamily={genre.typography.headingFont}
        fontWeight={700}
        fontSize={38}
      >
        {label}
      </text>
      {sublabel ? (
        <text
          y={36}
          textAnchor="middle"
          fill={textColor}
          fontFamily={genre.typography.monoFont}
          fontWeight={600}
          fontSize={29}
        >
          {sublabel}
        </text>
      ) : null}
    </g>
  );
};

interface LinkProps {
  d: string;
  startFrame: number;
  durationFrames?: number;
  color: string;
  dashed?: boolean;
  label?: string;
  labelX?: number;
  labelY?: number;
}

const Link: React.FC<LinkProps> = ({
  d,
  startFrame,
  durationFrames = 14,
  color,
  dashed = false,
  label,
  labelX = 0,
  labelY = 0,
}) => {
  const frame = useCurrentFrame();
  const genre = useGenre();
  const progress = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationFrames)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const evolved = evolvePath(progress, d);

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={dashed ? "16 12" : evolved.strokeDasharray}
        strokeDashoffset={evolved.strokeDashoffset}
        opacity={progress > 0 ? 1 : 0}
      />
      {label && progress > 0.45 ? (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          fill={color}
          fontFamily={genre.typography.monoFont}
          fontWeight={700}
          fontSize={28}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

const UseCaseBadge: React.FC<{ text: string; delay?: number }> = ({
  text,
  delay = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const genre = useGenre();

  const scale = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, stiffness: 190 },
  });

  return (
    <div
      style={{
        marginTop: 34,
        padding: "16px 34px",
        backgroundColor: genre.palette.ink,
        color: genre.palette.highlight,
        fontFamily: genre.typography.monoFont,
        fontWeight: 700,
        fontSize: Math.round(width * 0.033),
        borderRadius: 999,
        transform: `scale(${scale})`,
        letterSpacing: 0.8,
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
};

/** 1. Strong / Atomic Consistency diagram — paced to audio duration */
export const StrongDiagram: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const genre = useGenre();
  const at = (pct: number) => Math.round(durationInFrames * pct);
  const syncedReplicas = frame >= at(0.6);
  const syncedClient = frame >= at(0.76);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={940} height={700} viewBox="0 0 940 700" style={{ overflow: "visible" }}>
        <Node x={200} y={100} label="CLIENT A" sublabel="send ₹50" tone="accent" delay={0} />
        <Node
          x={740}
          y={100}
          label="CLIENT B"
          sublabel={syncedClient ? "sees ₹50 ✓" : "waiting..."}
          tone={syncedClient ? "success" : "default"}
          delay={at(0.06)}
        />
        <Node x={470} y={345} label="LEADER" sublabel="LOCK + SYNC" tone="alt" delay={at(0.14)} w={350} />
        <Node
          x={220}
          y={595}
          label="REPLICA 1"
          sublabel={syncedReplicas ? "₹50 ✓" : "₹100"}
          tone={syncedReplicas ? "success" : "default"}
          delay={at(0.22)}
        />
        <Node
          x={720}
          y={595}
          label="REPLICA 2"
          sublabel={syncedReplicas ? "₹50 ✓" : "₹100"}
          tone={syncedReplicas ? "success" : "default"}
          delay={at(0.26)}
        />

        <Link d="M 260 170 L 400 274" startFrame={at(0.26)} durationFrames={at(0.12)} color={genre.palette.accent} label="1. WRITE" labelX={255} labelY={248} />
        <Link d="M 380 416 L 265 524" startFrame={at(0.45)} durationFrames={at(0.14)} color={genre.palette.accentAlt} label="2. SYNC" labelX={230} labelY={472} />
        <Link d="M 560 416 L 675 524" startFrame={at(0.45)} durationFrames={at(0.14)} color={genre.palette.accentAlt} label="2. SYNC" labelX={715} labelY={472} />
        <Link d="M 545 274 L 685 170" startFrame={at(0.68)} durationFrames={at(0.1)} color={genre.palette.success} label="3. ACK" labelX={695} labelY={248} />
      </svg>
      <UseCaseBadge text="BANKS • LEDGERS • INVENTORY" delay={at(0.64)} />
    </div>
  );
};

/** 2. Eventual Consistency diagram — paced to audio duration */
export const EventualDiagram: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const genre = useGenre();
  const at = (pct: number) => Math.round(durationInFrames * pct);
  const caughtUp = frame >= at(0.72);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={940} height={660} viewBox="0 0 940 660" style={{ overflow: "visible" }}>
        <Node x={210} y={110} label="USER A" sublabel="likes post" tone="accent" delay={0} />
        <Node
          x={730}
          y={110}
          label="USER B"
          sublabel={caughtUp ? "sees 101 ✓" : "sees 100 (old)"}
          tone={caughtUp ? "success" : "danger"}
          delay={at(0.08)}
        />
        <Node x={210} y={445} label="SERVER 1" sublabel="101 (FAST!)" tone="alt" delay={at(0.14)} />
        <Node
          x={730}
          y={445}
          label="SERVER 2"
          sublabel={caughtUp ? "101 ✓" : "100 (lag)"}
          tone={caughtUp ? "success" : "danger"}
          delay={at(0.18)}
        />

        <Link d="M 210 182 L 210 372" startFrame={at(0.2)} durationFrames={at(0.1)} color={genre.palette.accent} label="1. FAST ACK" labelX={120} labelY={282} />
        <Link d="M 730 182 L 730 372" startFrame={at(0.34)} durationFrames={at(0.12)} color={caughtUp ? genre.palette.success : genre.palette.danger} label={caughtUp ? "CAUGHT UP" : "OLD VALUE"} labelX={825} labelY={282} />
        <Link d="M 372 445 L 568 445" startFrame={at(0.5)} durationFrames={at(0.22)} color={genre.palette.accentAlt} dashed label="SYNC LATER" labelX={470} labelY={412} />
      </svg>
      <UseCaseBadge text="DNS • LIKES • SOCIAL FEEDS" delay={at(0.62)} />
    </div>
  );
};

/** 3. Causal Consistency diagram — paced to audio duration */
export const CausalDiagram: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const genre = useGenre();
  const at = (pct: number) => Math.round(durationInFrames * pct);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={940} height={680} viewBox="0 0 940 680" style={{ overflow: "visible" }}>
        <Node x={220} y={130} label="POST (A)" sublabel="new photo" tone="alt" delay={0} w={330} />
        <Node x={720} y={130} label="REPLY (B)" sublabel="nice shot!" tone="accent" delay={at(0.16)} w={330} />
        <Link d="M 388 130 L 552 130" startFrame={at(0.18)} durationFrames={at(0.14)} color={genre.palette.ink} label="CAUSES" labelX={470} labelY={98} />

        <Node x={470} y={365} label="LIKE (C)" sublabel="unrelated" tone="default" delay={at(0.34)} w={310} />

        <Node x={220} y={595} label="VIEW 1" sublabel="A → B → C ✓" tone="success" delay={at(0.48)} w={330} />
        <Node x={720} y={595} label="VIEW 2" sublabel="C → A → B ✓" tone="success" delay={at(0.56)} w={330} />
        <Link d="M 220 202 L 220 524" startFrame={at(0.44)} durationFrames={at(0.14)} color={genre.palette.accentAlt} dashed />
        <Link d="M 720 202 L 720 524" startFrame={at(0.52)} durationFrames={at(0.14)} color={genre.palette.accent} dashed />
      </svg>
      <UseCaseBadge text="CHAT • THREADS • COLLAB DOCS" delay={at(0.62)} />
    </div>
  );
};

/** Summary comparison table card */
export const SummaryTable: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const genre = useGenre();

  const rows = [
    { name: "STRONG", tradeoff: "Latest always", where: "Banks", color: genre.palette.accentAlt },
    { name: "EVENTUAL", tradeoff: "Fast + scales", where: "Likes / DNS", color: genre.palette.accent },
    { name: "CAUSAL", tradeoff: "Cause → Effect", where: "Chat / Docs", color: genre.palette.success },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30, width: Math.round(width * 0.86) }}>
      {rows.map((row, idx) => {
        const s = spring({
          frame: Math.max(0, frame - idx * 7),
          fps,
          config: { damping: 14, stiffness: 180 },
        });
        return (
          <div
            key={row.name}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "28px 34px",
              backgroundColor: genre.palette.surface,
              border: `6px solid ${genre.palette.border}`,
              borderRadius: genre.motion.borderRadius,
              boxShadow: `10px 10px 0px ${row.color}`,
              transform: `scale(${s})`,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: genre.typography.headingFont,
                  fontWeight: 700,
                  fontSize: Math.round(width * 0.052),
                  color: row.color,
                }}
              >
                {row.name}
              </div>
              <div
                style={{
                  fontFamily: genre.typography.bodyFont,
                  fontSize: Math.round(width * 0.038),
                  color: genre.palette.ink,
                }}
              >
                {row.tradeoff}
              </div>
            </div>
            <div
              style={{
                fontFamily: genre.typography.monoFont,
                fontWeight: 700,
                fontSize: Math.round(width * 0.034),
                color: genre.palette.muted,
              }}
            >
              {row.where}
            </div>
          </div>
        );
      })}
    </div>
  );
};
