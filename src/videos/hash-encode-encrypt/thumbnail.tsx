import React from "react";
import { AbsoluteFill } from "remotion";
import { doodleGenre } from "../../genres";
import { Frame, GenreProvider } from "../../primitives";
import {
  FileDoodle,
  FingerprintDoodle,
  LockDoodle,
} from "../../primitives/doodle/DoodleIcons";

export const HashEncodeEncryptThumb: React.FC = () => {
  return (
    <GenreProvider genre={doodleGenre}>
      <Frame>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "80px 70px",
            gap: 56,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 22,
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1,
            }}
          >
            <div style={{ fontSize: 122, color: "#FFFFFF" }}>ENCODE</div>
            <div
              style={{
                fontSize: 122,
                color: "#000000",
                backgroundColor: "#FFFFFF",
                padding: "12px 44px",
                borderRadius: 24,
              }}
            >
              ENCRYPT
            </div>
            <div style={{ fontSize: 122, color: "#FFFFFF" }}>HASH</div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 64,
            }}
          >
            <FileDoodle size={160} label="0101" />
            <LockDoodle size={160} open={false} />
            <FingerprintDoodle size={160} />
          </div>

          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              fontSize: 44,
              color: "#FFFFFF",
              letterSpacing: 4,
              border: "5px solid #FFFFFF",
              borderRadius: 16,
              padding: "14px 36px",
            }}
          >
            NOT THE SAME.
          </div>
        </AbsoluteFill>
      </Frame>
    </GenreProvider>
  );
};
