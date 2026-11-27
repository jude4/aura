"use client";

import { ContactShadows, Environment, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { type ComponentRef, Suspense, useEffect, useRef } from "react";
import { MathUtils, PCFShadowMap, Spherical, Vector3 } from "three";

import { assetUrl } from "@/lib/assets";
import { Landscape } from "./Landscape";
import { LivingRoom } from "./LivingRoom";

const cameraPosition: [number, number, number] = [3.25, 2.1, 4.7];
const cameraTarget: [number, number, number] = [0.05, 2.16, -1.5];

function RoomLights() {
  return (
    <>
      <Environment
        files={assetUrl("environments/kiara-1-dawn-1k.hdr")}
        environmentIntensity={0.25}
        environmentRotation={[0, 0.5, 0]}
      />
      <hemisphereLight args={["#f3f6f8", "#b4a991", 1.0]} />
      <directionalLight
        position={[-8, 5.5, -10]}
        color="#fff1da"
        intensity={2.0}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={8}
        shadow-camera-bottom={-7}
        shadow-camera-far={30}
        shadow-normalBias={0.026}
        shadow-radius={2.3}
      />
      <directionalLight position={[4, 6, 5]} color="#fff8ef" intensity={0.45} />
    </>
  );
}

function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

function RoomCamera({ resetToken }: { resetToken: number }) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const activeCamera = useThree((state) => state.camera);
  const renderer = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const portraitFov = 2 * Math.atan(Math.tan(MathUtils.degToRad(20)) / aspect);
  const fov = MathUtils.clamp(MathUtils.radToDeg(portraitFov), 57, 78);

  useEffect(() => {
    const canvas = renderer.domElement;
    canvas.setAttribute("tabindex", "0");
    canvas.setAttribute("aria-label", "3D room. Use arrow keys to orbit, plus and minus to zoom.");

    function handleKeyDown(event: KeyboardEvent) {
      const controls = controlsRef.current;
      if (!controls || event.altKey || event.ctrlKey || event.metaKey) return;

      const offset = new Vector3().subVectors(controls.object.position, controls.target);
      const orbit = new Spherical().setFromVector3(offset);

      switch (event.key) {
        case "ArrowLeft": orbit.theta += 0.065; break;
        case "ArrowRight": orbit.theta -= 0.065; break;
        case "ArrowUp": orbit.phi += 0.055; break;
        case "ArrowDown": orbit.phi -= 0.055; break;
        case "+":
        case "=": orbit.radius -= 0.4; break;
        case "-": orbit.radius += 0.4; break;
        default: return;
      }

      event.preventDefault();
      controls.object.position.copy(controls.target).add(offset.setFromSpherical(orbit));
      controls.update();
      invalidate();
    }

    canvas.addEventListener("keydown", handleKeyDown);
    return () => canvas.removeEventListener("keydown", handleKeyDown);
  }, [invalidate, renderer]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Clear unfinished pointer easing before restoring the authored pose.
    controls.enableDamping = false;
    controls.update();
    controls.target.set(...cameraTarget);
    controls.object.position.set(...cameraPosition);
    controls.enableDamping = true;
    controls.update();
    invalidate();
  }, [activeCamera, invalidate, resetToken]);

  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={cameraPosition}
        near={0.05}
        far={120}
        fov={fov}
      />
      <OrbitControls
        ref={controlsRef}
        target={cameraTarget}
        enablePan={false}
        enableDamping
        dampingFactor={0.13}
        rotateSpeed={0.56}
        zoomSpeed={0.66}
        minDistance={4.9}
        maxDistance={7.6}
        minAzimuthAngle={0.22}
        maxAzimuthAngle={0.79}
        minPolarAngle={1.36}
        maxPolarAngle={1.68}
      />
    </>
  );
}

type ExperienceCanvasProps = {
  resetToken: number;
  onReady: () => void;
};

export default function ExperienceCanvas({ resetToken, onReady }: ExperienceCanvasProps) {
  return (
    <Canvas
      camera={{ position: cameraPosition, fov: 57, near: 0.05, far: 120 }}
      shadows={{ type: PCFShadowMap }}
      dpr={[1, 1.5]}
      frameloop="demand"
      gl={{ alpha: false, antialias: true }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <color attach="background" args={["#282b27"]} />
      <Suspense fallback={null}>
        <RoomLights />
        <Landscape />
        <LivingRoom />
        <ContactShadows position={[0, 0.048, -0.3]} scale={[8.5, 7]} far={0.8} opacity={0.34} blur={2.5} frames={1} resolution={512} color="#2e291f" />
        <RoomCamera resetToken={resetToken} />
        <SceneReady onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
