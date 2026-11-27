import { ContactShadows, Environment } from "@react-three/drei";
import { assetUrl } from "@/lib/assets";
import { graphicsProfiles, type GraphicsQuality } from "./graphics";

// Lighting stays separate from surface textures so the sun, sky, and exposure
// can be authored independently for another time of day.
export const daylight = {
  exposure: 1.025,
  skyIntensity: 0.48,
  sunPosition: [-8.5, 5.7, -7.2] as const,
  sunColor: "#fff3df",
  sunIntensity: 2.15,
};

const contactArea: [number, number] = [8.5, 7];

export function RoomLighting({ quality }: { quality: GraphicsQuality }) {
  const profile = graphicsProfiles[quality];

  return (
    <>
      <Environment
        files={assetUrl("environments/lebombo-1k.hdr")}
        environmentIntensity={daylight.skyIntensity}
        environmentRotation={[0, -2.26, 0]}
      />
      <hemisphereLight args={["#eff5fb", "#b5a795", 0.93]} />
      <directionalLight
        key={quality}
        position={daylight.sunPosition}
        color={daylight.sunColor}
        intensity={daylight.sunIntensity}
        castShadow
        shadow-mapSize={[profile.sunShadowSize, profile.sunShadowSize]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7.4}
        shadow-camera-bottom={-6.2}
        shadow-camera-near={0.5}
        shadow-camera-far={27}
        shadow-bias={-0.0001}
        shadow-normalBias={0.021}
        shadow-radius={profile.sunShadowRadius}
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
