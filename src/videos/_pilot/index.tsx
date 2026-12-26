import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { getGenre } from "../../genres";
import {
  Camera,
  Captions,
  Frame,
  GenreProvider,
  StickFigure,
} from "../../primitives";
import { msToFrames } from "../../voice/types";
import { pilotTimeline } from "./script";

export interface StickInkPilotProps {
  genreId?: "stick-ink" | "editorial-paper" | "blueprint-light";
}

export const StickInkPilot: React.FC<StickInkPilotProps> = ({
  genreId = "stick-ink",
}) => {
  const genre = getGenre(genreId);
  const { fps, width, height } = useVideoConfig();

  const [hook, twist, punch] = pilotTimeline.beats;
  const hookStart = msToFrames(hook.startMs, fps);
  const twistStart = msToFrames(twist.startMs, fps);
  const punchStart = msToFrames(punch.startMs, fps);
  const totalFrames = msToFrames(pilotTimeline.durationMs, fps);

  return (
    <GenreProvider genre={genre}>
      <Frame>
        <AbsoluteFill
          style={{
            paddingTop: height * genre.format.safeZone.top,
            paddingLeft: width * genre.format.safeZone.left,
            paddingRight: width * genre.format.safeZone.right,
            alignItems: "center",
          }}
        >
          <div
            style={{
              marginTop: height * 0.04,
              fontFamily: genre.typography.headingFont,
              fontWeight: genre.typography.headingWeight,
              fontSize: Math.round(width * 0.068),
              textAlign: "center",
              lineHeight: 1.08,
              color: genre.palette.ink,
            }}
          >
            Inflation in{" "}
            <span style={{ color: genre.palette.accent }}>10 seconds</span>
          </div>
        </AbsoluteFill>

        <Sequence durationInFrames={twistStart}>
          <Camera zoomFrom={1} zoomTo={1.06} durationInFrames={twistStart}>
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: Math.round(width * 0.06),
                paddingBottom: height * 0.08,
              }}
            >
              <StickFigure
                pose="point"
                expression="smug"
                accessory="tie"
                label="BANK"
                talking
                size={Math.round(height * 0.25)}
              />
              <StickFigure
                pose="think"
                expression="worried"
                accessory="glasses"
                label="YOU"
                flipX
                size={Math.round(height * 0.24)}
              />
            </AbsoluteFill>
          </Camera>
        </Sequence>

        <Sequence from={twistStart} durationInFrames={punchStart - twistStart}>
          <Camera
            zoomFrom={1.06}
            zoomTo={1.12}
            durationInFrames={punchStart - twistStart}
          >
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: Math.round(width * 0.06),
                paddingBottom: height * 0.08,
              }}
            >
              <StickFigure
                pose="celebrate"
                expression="happy"
                accessory="tie"
                label="PRINTER"
                talking
                size={Math.round(height * 0.25)}
              />
              <StickFigure
                pose="shocked"
                expression="shocked"
                accessory="glasses"
                label="YOU"
                flipX
                size={Math.round(height * 0.24)}
              />
            </AbsoluteFill>
          </Camera>
        </Sequence>

        <Sequence
          from={punchStart}
          durationInFrames={Math.max(1, totalFrames - punchStart + hookStart)}
        >
          <Camera
            zoomFrom={1.0}
            zoomTo={1.08}
            shake={1.8}
            durationInFrames={Math.max(1, totalFrames - punchStart)}
          >
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                paddingBottom: height * 0.08,
              }}
            >
              <StickFigure
                pose="shrug"
                expression="worried"
                accessory="glasses"
                label="STILL BROKE"
                size={Math.round(height * 0.28)}
              />
            </AbsoluteFill>
          </Camera>
        </Sequence>

        <Captions words={pilotTimeline.words} />
      </Frame>
    </GenreProvider>
  );
};
