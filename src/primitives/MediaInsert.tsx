import React from "react";
import {
  Img,
  OffthreadVideo,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useGenre } from "./GenreProvider";

export interface MediaInsertProps {
  src: string;
  kind?: "image" | "video";
  caption?: string;
  fit?: "cover" | "contain";
  widthFraction?: number;
  heightFraction?: number;
  rotateDeg?: number;
}

/**
 * Drop-in framed slot for memes, GIFs, screenshots, or video clips.
 * Inherits border, surface, radius, and spring motion from the active genre.
 */
export const MediaInsert: React.FC<MediaInsertProps> = ({
  src,
  kind = "image",
  caption,
  fit = "contain",
  widthFraction = 0.78,
  heightFraction = 0.34,
  rotateDeg = -1.5,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const genre = useGenre();

  const scale = spring({
    frame,
    fps,
    config: {
      damping: genre.motion.springDamping,
      stiffness: genre.motion.springStiffness,
    },
  });

  const frameW = Math.round(width * widthFraction);
  const frameH = Math.round(height * heightFraction);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${scale}) rotate(${rotateDeg}deg)`,
      }}
    >
      <div
        style={{
          width: frameW,
          height: frameH,
          backgroundColor: genre.palette.surface,
          border: `${genre.motion.strokeWidth}px solid ${genre.palette.border}`,
          borderRadius: genre.motion.borderRadius,
          boxShadow: `10px 10px 0px ${genre.palette.ink}`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {kind === "video" ? (
          <OffthreadVideo
            src={src}
            style={{ width: "100%", height: "100%", objectFit: fit }}
          />
        ) : (
          <Img
            src={src}
            style={{ width: "100%", height: "100%", objectFit: fit }}
          />
        )}
      </div>

      {caption ? (
        <div
          style={{
            marginTop: Math.round(height * 0.012),
            padding: "6px 18px",
            backgroundColor: genre.palette.ink,
            color: genre.palette.background,
            fontFamily: genre.typography.monoFont,
            fontSize: Math.round(width * 0.026),
            borderRadius: 8,
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};
