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

const surfaces = ["oak", "oak-panel", "travertine", "concrete"];
const maps = ["color", "normal", "roughness"];
const textureUrls = surfaces.flatMap((surface) =>
  maps.map((map) => assetUrl(`textures/${surface}/${map}.webp`)),
);

function finishMaps(textures: Texture[], offset: number, repeat: [number, number]) {
  return textures.slice(offset, offset + 3).map((original, index) => {
    const texture = original.clone();
    texture.colorSpace = index === 0 ? SRGBColorSpace : NoColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(...repeat);
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  });
}

function finish(
  source: Texture[],
  offset: number,
  repeat: [number, number],
  normalStrength: number,
  color = "#ffffff",
) {
  const [map, normalMap, roughnessMap] = finishMaps(source, offset, repeat);
  return {
    color,
    map,
    normalMap,
    normalScale: new Vector2(normalStrength, normalStrength),
    roughness: 1,
    roughnessMap,
  };
}

export function LivingRoom() {
  const textures = useLoader(TextureLoader, textureUrls);
  const materials = useMemo<ArchitectureMaterials>(
    () => ({
      oak: finish(textures, 0, [3.4, 3], 0.5, "#e8dfce"),
      panel: finish(textures, 3, [1, 1], 0.24, "#ae9070"),
      travertine: finish(textures, 6, [1, 0.56], 0.48, "#f1e6d6"),
      concrete: finish(textures, 9, [3, 2], 0.62, "#d9d3c9"),
    }),
    [textures],
  );

  useEffect(() => {
    return () => {
      for (const material of Object.values(materials)) {
        material.map?.dispose();
        material.normalMap?.dispose();
        material.roughnessMap?.dispose();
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
