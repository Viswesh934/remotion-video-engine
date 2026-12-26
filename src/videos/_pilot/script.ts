import { estimateTimeline } from "../../voice/types";

export const PILOT_BEATS = [
  { id: "hook", text: "Why does printing money make your coffee cost more?" },
  { id: "twist", text: "More cash chases the exact same cup." },
  { id: "punch", text: "Your salary stayed flat. Prices didn't." },
];

export const pilotTimeline = estimateTimeline(PILOT_BEATS, {
  fps: 30,
  wordsPerMinute: 175,
  pauseMs: 220,
});
