"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { lazy, Suspense, useEffect } from "react";
import { ACESFilmicToneMapping, MathUtils, PCFShadowMap, SRGBColorSpace } from "three";

import { Landscape } from "./Landscape";
import { LivingRoom } from "./LivingRoom";
import { WeatherSystem } from "./WeatherSystem";
import { daylight, RoomLighting } from "./RoomLighting";
import { RenderMonitor } from "./RenderMonitor";
import type { NavigationMode } from "../store";
import { Guided } from "./navigation/Guided";
import type { ViewpointId } from "./navigation/viewpoints";
import { graphicsProfiles, type GraphicsQuality, type RenderSample } from "./graphics";

const cameraPosition: [number, number, number] = [3.25, 2.1, 4.7];
const FirstPerson = lazy(() => import("./navigation/FirstPerson").then((module) => ({ default: module.FirstPerson })));

function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

function RoomLens() {
  const aspect = useThree((state) => state.size.width / state.size.height);
  const portraitFov = 2 * Math.atan(Math.tan(MathUtils.degToRad(20)) / aspect);
  const fov = MathUtils.clamp(MathUtils.radToDeg(portraitFov), 57, 78);

  return <PerspectiveCamera makeDefault position={cameraPosition} near={0.05} far={120} fov={fov} />;
}

type ExperienceCanvasProps = {
  resetToken: number;
  quality: GraphicsQuality;
  mode: NavigationMode;
  paused: boolean;
  viewpoint: ViewpointId;
  viewpointRevision: number;
  onViewpointChange: (viewpoint: ViewpointId) => void;
  speed: number;
  touchMove: { x: number; y: number };
  onSample?: (sample: RenderSample) => void;
  onReady: () => void;
};

export default function ExperienceCanvas({
  resetToken, quality, mode, paused, viewpoint, viewpointRevision, onViewpointChange,
  speed, touchMove, onSample, onReady,
}: ExperienceCanvasProps) {
  const profile = graphicsProfiles[quality];
  return (
    <Canvas
      camera={{ position: cameraPosition, fov: 57, near: 0.05, far: 120 }}
      shadows={{ type: PCFShadowMap }}
      dpr={[1, profile.maximumDpr]}
      frameloop="demand"
      gl={{
        alpha: false,
        antialias: true,
        toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace,
        toneMappingExposure: daylight.exposure,
      }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <color attach="background" args={["#282b27"]} />
      <Suspense fallback={null}>
        <RoomLighting quality={quality} />
        <WeatherSystem />
        <Landscape />
        <LivingRoom />

        <RoomLens />
        {mode === "guided" ? (
          <Guided
            paused={paused}
            resetToken={resetToken}
            viewpoint={viewpoint}
            viewpointRevision={viewpointRevision}
            onViewpointChange={onViewpointChange}
          />
        ) : (
          <Suspense fallback={null}>
            <FirstPerson paused={paused} resetToken={resetToken} speed={speed} touchMove={touchMove} />
          </Suspense>
        )}
        <SceneReady onReady={onReady} />
        {onSample && <RenderMonitor key={quality} onSample={onSample} />}
      </Suspense>
    </Canvas>
  );
}
