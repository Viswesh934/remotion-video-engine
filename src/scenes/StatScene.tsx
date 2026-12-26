import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  Camera,
  SimpleBarChart,
  StatCard,
  type SimpleBarChartProps,
  type StatCardProps,
} from "../primitives";

export interface StatSceneProps {
  durationInFrames: number;
  stat?: StatCardProps;
  chart?: SimpleBarChartProps;
  zoomFrom?: number;
  zoomTo?: number;
}

/**
 * Reusable data beat showcasing either a StatCard counter or SimpleBarChart.
 */
export const StatScene: React.FC<StatSceneProps> = ({
  durationInFrames,
  stat,
  chart,
  zoomFrom = 0.98,
  zoomTo = 1.04,
}) => {
  const { height } = useVideoConfig();

  return (
    <Camera
      zoomFrom={zoomFrom}
      zoomTo={zoomTo}
      durationInFrames={durationInFrames}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: height * 0.08,
        }}
      >
        {chart ? <SimpleBarChart {...chart} /> : null}
        {stat ? <StatCard {...stat} /> : null}
      </AbsoluteFill>
    </Camera>
  );
};
