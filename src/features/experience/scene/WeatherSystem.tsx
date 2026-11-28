"use client";

import { useExperience } from "@/features/experience/store";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export function WeatherSystem() {
  const weather = useExperience((state) => state.weather);
  const timeHour = useExperience((state) => state.timeHour);
  const { scene } = useThree();

  const rainParticles = useRef<THREE.Points>(null);
  const snowParticles = useRef<THREE.Points>(null);

  // Initialize fog
  useEffect(() => {
    scene.fog = new THREE.FogExp2("#b5a795", 0.05);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  // Update fog and lighting based on weather
  useEffect(() => {
    if (scene.fog instanceof THREE.FogExp2) {
      if (weather === "foggy") {
        scene.fog.density = 0.2;
        scene.fog.color.set("#dcdcdc");
      } else if (weather === "rainy") {
        scene.fog.density = 0.08;
        scene.fog.color.set("#a0a0a0");
      } else {
        scene.fog.density = 0.03;
        scene.fog.color.set("#b5a795");
      }
    }
  }, [weather, scene.fog]);

  // Simple particle update loop
  useFrame((_, delta) => {
    if (rainParticles.current && weather === "rainy") {
      const positions = rainParticles.current.geometry.attributes.position.array as Float32Array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= delta * 10; // Rain falls fast
        if (positions[i] < -5) positions[i] = 10;
      }
      rainParticles.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const particles = useMemo(() => {
    const count = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 40;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  return (
    <>
      {weather === "rainy" && (
        <points ref={rainParticles} geometry={particles}>
          <pointsMaterial
            size={0.1}
            color="#bbddff"
            transparent
            opacity={0.4}
            depthWrite={false}
          />
        </points>
      )}
    </>
  );
}
