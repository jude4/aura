import { useTexture } from "@react-three/drei";
import { BackSide, SRGBColorSpace } from "three";
import { assetUrl } from "@/lib/assets";

export function Landscape() {
  const panorama = useTexture(assetUrl("images/alpine-valley.webp"), (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.repeat.set(-1, 1);
    texture.offset.set(1, 0);
    texture.needsUpdate = true;
  });

  // The distant cylinder keeps the view in place as the camera orbits in the room.
  return (
    <mesh position={[0, 3, 0]}>
      <cylinderGeometry args={[65, 65, 60, 96, 1, true, 2.4, 2.85]} />
      <meshBasicMaterial map={panorama} side={BackSide} toneMapped={false} />
    </mesh>
  );
}
