import { ContactShadows, Environment, Sky } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Color, DirectionalLight, MathUtils, Vector3 } from "three";
import { useExperience } from "@/features/experience/store";
import { assetUrl } from "@/lib/assets";
import { graphicsProfiles, type GraphicsQuality } from "./graphics";

// Helper function to calculate sun position (azimuth, elevation) based on time (0-24h)
function calculateSunState(timeHour: number) {
  // Convert 0-24 hours to angle (-PI to PI), midnight = -PI, noon = 0
  const angle = ((timeHour - 12) / 12) * Math.PI;

  // Elevation follows a curve: max at noon (12), min at midnight (0/24)
  const elevation = Math.sin((timeHour / 24) * Math.PI * 2 - Math.PI / 2);
  const azimuth = Math.cos(angle);

  // Map elevation to 3D spherical coordinate position for Three.js
  const distance = 45;
  const phi = MathUtils.degToRad(90 - elevation * 60); // Sun angle from zenith
  const theta = MathUtils.degToRad(azimuth * 120 - 45); // Sun direction angle

  const sunPosition = new Vector3().setFromSphericalCoords(distance, phi, theta);

  // Dynamic light intensity and colors based on elevation
  let sunIntensity = 0;
  let sunColor = new Color("#ffffff");
  let skyColor = new Color("#eff5fb");
  let groundColor = new Color("#b5a795");
  let ambientIntensity = 0.5;

  if (elevation > 0.1) {
    // Daytime
    const t = MathUtils.smoothstep(elevation, 0.1, 1.0);
    sunIntensity = MathUtils.lerp(1.2, 2.5, t);
    sunColor.setHSL(0.1, 0.8, MathUtils.lerp(0.6, 0.9, t)); // Warm golden to crisp daylight
    skyColor.setHSL(0.6, 0.5, MathUtils.lerp(0.7, 0.9, t));
    groundColor.setHSL(0.08, 0.2, 0.6);
    ambientIntensity = MathUtils.lerp(0.6, 1.0, t);
  } else if (elevation > -0.1) {
    // Twilight / Sunrise / Sunset
    const t = MathUtils.smoothstep(elevation, -0.1, 0.1);
    sunIntensity = MathUtils.lerp(0.1, 1.2, t);
    sunColor.setHSL(0.05, 0.9, 0.5); // Deep reddish golden hour
    skyColor.setHSL(0.75, 0.6, 0.4); // Blue hour violet / deep blue
    groundColor.setHSL(0.05, 0.3, 0.3);
    ambientIntensity = 0.4;
  } else {
    // Night
    sunIntensity = 0.05; // Moonlight/starlight fill
    sunColor.set("#3a5311"); // Cool blue-green moonlight
    skyColor.set("#0a1128");
    groundColor.set("#050814");
    ambientIntensity = 0.15;
  }

  // Exposure for tone mapping: higher during day, lower at night
  // Maps ambientIntensity range [0.15, 1.0] to exposure [0.1, 2.0]
  const exposure = Math.max(0.1, Math.min(2.0, ambientIntensity * 2));

  return {
    sunPosition: [sunPosition.x, Math.max(sunPosition.y, -5), sunPosition.z] as [number, number, number],
    sunIntensity,
    sunColor,
    skyColor,
    groundColor,
    ambientIntensity,
    elevation,
    exposure,
  };
}

// Compatibility export for ExperienceCanvas.tsx — provides dynamic exposure
// based on current time-of-day state from the experience store
export const daylight = {
  exposure: 1.0, // default; will be set from calculateSunState below
};

// Set exposure from initial timeHour when module loads
// This will be updated on each timeHour change via the useEffect in RoomLighting
const initialTimeHour = 12; // will be overridden by the store's initial state
daylight.exposure = Math.max(0.1, Math.min(2.0, initialTimeHour / 24 * 2));

export function RoomLighting({ quality }: { quality: GraphicsQuality }) {
  const profile = graphicsProfiles[quality];
  const timeHour = useExperience((state) => state.timeHour);
  const isAutoTimeProgression = useExperience((state) => state.isAutoTimeProgression);
  const setTimeHour = useExperience((state) => state.setTimeHour);
  const invalidate = useThree((state) => state.invalidate);

  const sunLightRef = useRef<DirectionalLight>(null);

  // Handle continuous auto progression of time if enabled
  useFrame((_, delta) => {
    if (isAutoTimeProgression) {
      // Advance time: 1 real second = 0.1 hours in simulation speed
      const nextHour = (timeHour + delta * 0.2) % 24;
      setTimeHour(nextHour);
      invalidate();
    }
  });

  const sunState = calculateSunState(timeHour);

  useEffect(() => {
    if (sunLightRef.current) {
      sunLightRef.current.shadow?.needsUpdate && (sunLightRef.current.shadow.needsUpdate = true);
    }
    invalidate();
  }, [timeHour, quality, invalidate]);

  const contactArea: [number, number] = [8.5, 7];

  return (
    <>
      {/* Dynamic Sky Model */}
      <Sky
        distance={450000}
        sunPosition={sunState.sunPosition}
        inclination={0.6}
        azimuth={0.25}
        turbidity={timeHour > 5 && timeHour < 19 ? 8 : 2}
        rayleigh={timeHour > 5 && timeHour < 19 ? 2 : 0.5}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />

      <Environment
        files={assetUrl("environments/lebombo-1k.hdr")}
        environmentIntensity={Math.max(0.1, sunState.ambientIntensity * 0.5)}
        environmentRotation={[0, -2.26, 0]}
      />

      <hemisphereLight
        args={[sunState.skyColor.getStyle(), sunState.groundColor.getStyle(), sunState.ambientIntensity]}
      />

      {/* Primary Dynamic Directional Sun Light */}
      <directionalLight
        ref={sunLightRef}
        key={quality}
        position={sunState.sunPosition}
        color={sunState.sunColor}
        intensity={sunState.sunIntensity}
        castShadow
        shadow-mapSize={[profile.sunShadowSize, profile.sunShadowSize]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7.4}
        shadow-camera-bottom={-6.2}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
        shadow-bias={-0.0001}
        shadow-normalBias={0.021}
        shadow-radius={profile.sunShadowRadius}
        shadow-autoUpdate={isAutoTimeProgression}
      />

      {/* Interior Ambient Fill Light */}
      <directionalLight
        position={[3.8, 5.2, 4.4]}
        color="#f8f3ec"
        intensity={timeHour < 6 || timeHour > 19 ? 0.8 : 0.3}
      />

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