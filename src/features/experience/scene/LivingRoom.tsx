import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
} from "three";

import { assetUrl } from "@/lib/assets";

import { Architecture, type ArchitectureMaterials } from "./Architecture";
import { Furnishings } from "./Furnishings";

const surfaces = ["oak", "oak-panel", "travertine", "concrete"] as const;
const maps = ["color", "normal", "roughness", "ao"] as const;
const textureUrls = surfaces.flatMap((surface) =>
  maps.map((map) => assetUrl(`textures/${surface}/${map}.webp`)),
);

function finish(
  source: Texture[],
  surface: typeof surfaces[number],
  repeat: [number, number],
  normalStrength: number,
  swatch: ArchitectureMaterials["oak"],
): ArchitectureMaterials["oak"] {
  const offset = surfaces.indexOf(surface) * maps.length;
  const [map, normalMap, roughnessMap, aoMap] = maps.map((mapKind, index) => {
    const texture = source[offset + index].clone();
    texture.colorSpace = mapKind === "color" ? SRGBColorSpace : NoColorSpace;
    texture.channel = 0;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(...repeat);
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  });

  return {
    roughness: 1,
    ...swatch,
    map,
    normalMap,
    normalScale: new Vector2(normalStrength, normalStrength),
    roughnessMap,
    aoMap,
  };
}

export function LivingRoom() {
  const textures = useLoader(TextureLoader, textureUrls);
  const materials = useMemo<ArchitectureMaterials>(
    () => ({
      oak: finish(textures, "oak", [3.4, 3], 0.52, {
        color: "#f5ede1", aoMapIntensity: 0.55, clearcoat: 0.21, clearcoatRoughness: 0.47,
      }),
      panel: finish(textures, "oak-panel", [1, 1], 0.43, {
        color: "#d2c4ae", aoMapIntensity: 0.47, clearcoat: 0.13, clearcoatRoughness: 0.57,
      }),
      travertine: finish(textures, "travertine", [1, 0.56], 0.56, {
        color: "#f5f0e7", aoMapIntensity: 0.69,
      }),
      concrete: finish(textures, "concrete", [3, 2], 0.65, {
        color: "#dcd7ce", aoMapIntensity: 0.62,
      }),
    }),
    [textures],
  );

  useEffect(() => {
    return () => {
      for (const material of Object.values(materials)) {
        material.map?.dispose();
        material.normalMap?.dispose();
        material.roughnessMap?.dispose();
        material.aoMap?.dispose();
      }
    };
  }, [materials]);

  return (
    <>
      <Architecture materials={materials} />
      <Furnishings />
    </>
  );
}
