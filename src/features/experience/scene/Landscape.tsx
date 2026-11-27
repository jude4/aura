import { useTexture } from "@react-three/drei";
import { BackSide, SRGBColorSpace } from "three";
import { assetUrl } from "@/lib/assets";

const paverColors = ["#b1aa97", "#b9b09e", "#aea795", "#b4ab98"];

function TerraceRail({ length, bays }: { length: number; bays: number }) {
  return (
    <group>
      <mesh position={[0, 0.53, 0]}>
        <planeGeometry args={[length, 1.02]} />
        <meshBasicMaterial color="#becac6" opacity={0.06} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[length, 0.033, 0.045]} />
        <meshStandardMaterial color="#4a4c43" metalness={0.55} roughness={0.46} />
      </mesh>
      {Array.from({ length: bays + 1 }, (_, index) => (
        <mesh key={index} position={[-length / 2 + index * length / bays, 0.525, 0]}>
          <boxGeometry args={[0.036, 1.05, 0.04]} />
          <meshStandardMaterial color="#4a4c43" metalness={0.55} roughness={0.46} />
        </mesh>
      ))}
    </group>
  );
}

function TerraceRun({ length, sections }: { length: number; sections: number }) {
  return (
    <group>
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[length, 0.28, 1.86]} />
        <meshStandardMaterial color="#777366" roughness={0.88} />
      </mesh>
      {Array.from({ length: sections }, (_, index) => {
        const width = length / sections;
        return (
          <mesh key={index} position={[-length / 2 + (index + 0.5) * width, -0.095, 0]} receiveShadow>
            <boxGeometry args={[width - 0.014, 0.04, 1.86]} />
            <meshStandardMaterial color={paverColors[index % paverColors.length]} roughness={0.91} />
          </mesh>
        );
      })}
      <group position={[0, -0.075, -0.91]}>
        <TerraceRail length={length} bays={Math.ceil(length / 2)} />
      </group>
    </group>
  );
}

export function Landscape() {
  const panorama = useTexture(assetUrl("images/alpine-valley.webp"), (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.repeat.set(-1, 1);
    texture.offset.set(1, 0);
    texture.needsUpdate = true;
  });

  // The distant cylinder keeps the view in place as the camera orbits in the room.
  return (
    <>
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[65, 65, 60, 96, 1, true, 2.4, 2.85]} />
        <meshBasicMaterial map={panorama} side={BackSide} toneMapped={false} />
      </mesh>
      <group position={[-3.1, 0, -5.35]}>
        <TerraceRun length={8.72} sections={8} />
      </group>
      <group position={[-6.53, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <TerraceRun length={8.84} sections={8} />
      </group>
    </>
  );
}
