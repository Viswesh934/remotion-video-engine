import { estimateTimeline } from "../../voice/types";
import rawScript from "./script.json";

export const PILOT_BEATS = rawScript.beats;

export const pilotTimeline = estimateTimeline(PILOT_BEATS, {
  fps: 30,
  wordsPerMinute: 175,
  pauseMs: 220,
});
