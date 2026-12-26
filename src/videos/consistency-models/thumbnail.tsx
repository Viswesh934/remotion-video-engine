import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { editorialPaperGenre } from "../../genres";
import { Frame, GenreProvider } from "../../primitives";

export const ConsistencyModelsThumb: React.FC = () => {
  const { width, height } = useVideoConfig();
  const genre = editorialPaperGenre;

  return (
    <GenreProvider genre={genre}>
      <Frame>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingLeft: width * 0.05,
            paddingRight: width * 0.05,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: Math.round(height * 0.025),
            }}
          >
            {/* Huge dead-center word */}
            <div
              style={{
                padding: `${Math.round(height * 0.026)}px ${Math.round(width * 0.048)}px`,
                backgroundColor: genre.palette.accent,
                border: `10px solid ${genre.palette.ink}`,
                borderRadius: 24,
                boxShadow: `14px 14px 0px ${genre.palette.ink}`,
                fontFamily: genre.typography.headingFont,
                fontWeight: 700,
                fontSize: Math.round(width * 0.098),
                lineHeight: 1,
                letterSpacing: -2,
                color: genre.palette.background,
                textAlign: "center",
                transform: "rotate(-2deg)",
              }}
            >
              INCONSISTENT
            </div>

            {/* Clean minimal sub-strip */}
            <div
              style={{
                padding: "14px 30px",
                backgroundColor: genre.palette.ink,
                color: genre.palette.background,
                fontFamily: genre.typography.monoFont,
                fontWeight: 700,
                fontSize: Math.round(width * 0.032),
                borderRadius: 12,
                letterSpacing: 1.5,
              }}
            >
              100 ≠ 101
            </div>
          </div>
        </AbsoluteFill>
      </Frame>
    </GenreProvider>
  );
};
