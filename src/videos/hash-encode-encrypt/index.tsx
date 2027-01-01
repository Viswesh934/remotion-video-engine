import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { doodleGenre } from "../../genres";
import {
  BeatAudio,
  Captions,
  Frame,
  GenreProvider,
  SceneTransition,
} from "../../primitives";
import { Headline } from "../../scenes";
import { msToFrames } from "../../voice/types";
import { hashTimeline } from "./script";
import {
  EncodeDoodle,
  EncryptDoodle,
  HashDoodle,
  HookDoodle,
  SummaryDoodle,
} from "./visuals";

const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { height } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: height * 0.14,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const HashEncodeEncrypt: React.FC = () => {
  const { fps } = useVideoConfig();
  const [, encodeBeat, encryptBeat, hashBeat, summaryBeat] = hashTimeline.beats;

  const encodeStart = msToFrames(encodeBeat.startMs, fps);
  const encryptStart = msToFrames(encryptBeat.startMs, fps);
  const hashStart = msToFrames(hashBeat.startMs, fps);
  const summaryStart = msToFrames(summaryBeat.startMs, fps);
  const totalFrames = msToFrames(hashTimeline.durationMs, fps);

  return (
    <GenreProvider genre={doodleGenre}>
      <Frame>
        <Sequence durationInFrames={encodeStart}>
          <SceneTransition durationInFrames={encodeStart}>
            <Headline text="3 words everyone" accentText="mixes up" />
            <Center>
              <HookDoodle />
            </Center>
          </SceneTransition>
        </Sequence>

        <Sequence
          from={encodeStart}
          durationInFrames={encryptStart - encodeStart}
        >
          <SceneTransition durationInFrames={encryptStart - encodeStart}>
            <Headline text="Encoding →" accentText="Reformat" />
            <Center>
              <EncodeDoodle />
            </Center>
          </SceneTransition>
        </Sequence>

        <Sequence
          from={encryptStart}
          durationInFrames={hashStart - encryptStart}
        >
          <SceneTransition durationInFrames={hashStart - encryptStart}>
            <Headline text="Encryption →" accentText="Lock" />
            <Center>
              <EncryptDoodle />
            </Center>
          </SceneTransition>
        </Sequence>

        <Sequence from={hashStart} durationInFrames={summaryStart - hashStart}>
          <SceneTransition durationInFrames={summaryStart - hashStart}>
            <Headline text="Hashing →" accentText="One-way match" />
            <Center>
              <HashDoodle />
            </Center>
          </SceneTransition>
        </Sequence>

        <Sequence
          from={summaryStart}
          durationInFrames={Math.max(1, totalFrames - summaryStart)}
        >
          <SceneTransition
            durationInFrames={Math.max(1, totalFrames - summaryStart)}
            outFrames={0}
          >
            <Headline text="Remember" accentText="this" />
            <Center>
              <SummaryDoodle />
            </Center>
          </SceneTransition>
        </Sequence>

        <BeatAudio beats={hashTimeline.beats} />
        <Captions words={hashTimeline.words} beats={hashTimeline.beats} />
      </Frame>
    </GenreProvider>
  );
};
