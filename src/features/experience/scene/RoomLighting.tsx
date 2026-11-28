import { ContactShadows, Environment, hemisphereLight } from "@react-three/drei";
import { useExperience } from "@/features/experience/store";
import { assetUrl } from "@/lib/assets";
import { graphicsProfiles, type GraphicsQuality } from "./graphics";

// Lighting profiles indexed by time-of-day and weather.
// Each profile defines: sun position, sun color, exposure, sky intensity,
// and optional sky color gradient overrides.
type LightingProfile = {
  sunPosition: [number, number, number];
  sunColor: string;
  exposure: number;
  skyIntensity: number;
  // Optional: override the default sky gradient colors
  skyColorStart?: string;
  skyColorEnd?: string;
};

const lightingProfiles: Record<string, LightingProfile> = {
  // Day + Clear
  "clear-day": {
    sunPosition: [-8.5, 5.7, -7.2],
    sunColor: "#fff3df",
    exposure: 1.025,
    skyIntensity: 0.48,
  },
  // Day + Cloudy
  "cloudy-day": {
    sunPosition: [-8.5, 5.7, -7.2],
    sunColor: "#e0e7ef",
    exposure: 1.025,
    skyIntensity: 0.48,
    skyColorStart: "#c8d6e5",
    skyColorEnd: "#8992a5",
  },
  // Day + Rainy
  "rainy-day": {
    sunPosition: [-8.5, 5.7, -7.2],
    sunColor: "#b0c4de",
    exposure: 1.025,
    skyIntensity: 0.48,
    skyColorStart: "#a3c1e7",
    skyColorEnd: "#7fb3e6",
  },
  // Dawn + Clear
  "clear-dawn": {
    sunPosition: [-9.5, 6.5, -8.5],
    sunColor: "#ff8c42",
    exposure: 0.9,
    skyIntensity: 0.55,
  },
  // Dawn + Cloudy
  "cloudy-dawn": {
    sunPosition: [-9.5, 6.5, -8.5],
    sunColor: "#ff8c42",
    exposure: 0.9,
    skyIntensity: 0.55,
    skyColorStart: "#c8d6e5",
    skyColorEnd: "#8992a5",
  },
  // Dusk + Clear
  "clear-dusk": {
    sunPosition: [-7.5, 4.5, -6.5],
    sunColor: "#ff6b6b",
    exposure: 1.1,
    skyIntensity: 0.5,
  },
  // Dusk + Cloudy
  "cloudy-dusk": {
    sunPosition: [-7.5, 4.5, -6.5],
    sunColor: "#ff6b6b",
    exposure: 1.1,
    skyIntensity: 0.5,
    skyColorStart: "#c8d6e5",
    skyColorEnd: "#8992a5",
  },
  // Night + Clear
  "clear-night": {
    sunPosition: [-6.5, 3.0, -5.5],
    sunColor: "#4a90e2",
    exposure: 1.35,
    skyIntensity: 0.3,
  },
  // Night + Cloudy
  "cloudy-night": {
    sunPosition: [-6.5, 3.0, -5.5],
    sunColor: "#4a90e2",
    exposure: 1.35,
    skyIntensity: 0.3,
    skyColorStart: "#a3c1e7",
    skyColorEnd: "#7fb3e6",
  },
};

function getProfile(quality: GraphicsQuality): LightingProfile {
  const timeKey = ` ${useExperience.getState().timeOfDay}-${useExperience.getState().weather}`;
  const base = lightingProfiles[`${useExperience.getState().weather}-${useExperience.getState().timeOfDay}` as keyof typeof lightingProfiles];
  // Fallback to day+clear if profile not found
  const profile = base || lightingProfiles["clear-day"];
  return {
    ...profile,
    // Apply DPR cap from graphics profile (exposure scaling)
    exposure: profile.exposure * (quality === "high" ? 1.85 / 1.35 : 1),
  };
}

export function RoomLighting({ quality }: { quality: GraphicsQuality }) {
  const profile = getProfile(quality);
  const { sunPosition, sunColor, exposure, skyIntensity, skyColorStart, skyColorEnd } = profile;

  const contactArea: [number, number] = [8.5, 7];

  return (
    <>
      <Environment
        files={assetUrl("environments/lebombo-1k.hdr")}
        environmentIntensity={skyIntensity}
        environmentRotation={[0, -2.26, 0]}
        // Apply sky color gradient when specified
        skyColorStart={skyColorStart}
        skyColorEnd={skyColorEnd}
      />
      <hemisphereLight
        args={[skyColorStart || "#eff5fb", skyColorEnd || "#b5a795", 0.93]}
      />
      <directionalLight
        key={quality}
        position={sunPosition}
        color={sunColor}
        intensity={profile.sunIntensity || 2.15}
        castShadow
        shadow-mapSize={[profile.sunShadowSize || profile.sunShadowSize, profile.sunShadowSize || profile.sunShadowSize]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7.4}
        shadow-camera-bottom={-6.2}
        shadow-camera-near={0.5}
        shadow-camera-far={27}
        shadow-bias={-0.0001}
        shadow-normalBias={0.021}
        shadow-radius={profile.sunShadowRadius || 2.5}
        // The shadow camera is fixed. A camera orbit can reuse its world-space depth map.
        shadow-autoUpdate={false}
        shadow-needsUpdate
      />
      <directionalLight position={[3.8, 5.2, 4.4]} color="#f8f3ec" intensity={0.56} />
      <ContactShadows
        position={[0, 0.046, -0.3]}
        scale={contactArea}
        far={0.66}
        opacity={0.29}
        blur={2.5}
        frames={1}
        resolution={512}
        color="#312c24"
      />
    </>
  );
}
