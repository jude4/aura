import { Clone, useGLTF } from "@react-three/drei";
import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Mesh, MeshPhysicalMaterial, NoColorSpace, SRGBColorSpace, TextureLoader, Vector2 } from "three";
import { assetUrl } from "@/lib/assets";
import { useExperience } from "../store";

const modelUrls: Record<string, string> = {
  "alpine-sectional": assetUrl("models/alpine-sectional.glb"),
  "alpine-lounge-chair": assetUrl("models/alpine-lounge-chair.glb"),
  "alpine-coffee-table": assetUrl("models/alpine-coffee-table.glb"),
  "alpine-plant": assetUrl("models/alpine-plant.glb"),
  "alpine-rug": assetUrl("models/alpine-rug.glb"),
};

const marbleMaps = ["color", "normal", "roughness", "ao"].map(
  (kind) => assetUrl(`textures/marble/${kind}.webp`),
);

function useMarbleFinish() {
  const sources = useLoader(TextureLoader, marbleMaps);
  const finish = useMemo(() => {
    const textures = sources.map((source, index) => {
      const texture = source.clone();
      texture.flipY = false;
      texture.colorSpace = index === 0 ? SRGBColorSpace : NoColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      return texture;
    });
    const [map, normalMap, roughnessMap, aoMap] = textures;
    const material = new MeshPhysicalMaterial({
      name: "Honed marble slab",
      map,
      normalMap,
      normalScale: new Vector2(0.42, 0.42),
      roughnessMap,
      roughness: 0.96,
      aoMap,
      aoMapIntensity: 0.45,
      clearcoat: 0.12,
      clearcoatRoughness: 0.38,
    });
    return { material, textures };
  }, [sources]);

  useEffect(() => () => {
    finish.material.dispose();
    for (const texture of finish.textures) texture.dispose();
  }, [finish]);

  return finish.material;
}

export function Furnishings() {
  const sectionalGlf = useGLTF(modelUrls["alpine-sectional"]);
  const loungeChairGlf = useGLTF(modelUrls["alpine-lounge-chair"]);
  const coffeeTableGlf = useGLTF(modelUrls["alpine-coffee-table"]);
  const plantGlf = useGLTF(modelUrls["alpine-plant"]);
  const rugGlf = useGLTF(modelUrls["alpine-rug"]);

  const marble = useMarbleFinish();
  const furniture = useExperience((state) => state.furniture);
  const sofaColor = useExperience((state) => state.sofaColor);
  const chairColor = useExperience((state) => state.chairColor);

  const getSceneForModel = (model: string) => {
    switch (model) {
      case "alpine-sectional": return sectionalGlf.scene;
      case "alpine-lounge-chair": return loungeChairGlf.scene;
      case "alpine-coffee-table": return coffeeTableGlf.scene;
      case "alpine-plant": return plantGlf.scene;
      case "alpine-rug": return rugGlf.scene;
      default: return sectionalGlf.scene;
    }
  };

  return (
    <group name="Living room furnishings">
      <Clone object={rugGlf.scene} position={[-0.21, 0, -0.31]} receiveShadow />
      {furniture.map((item) => {
        const scene = getSceneForModel(item.model);
        const isSofa = item.model === "alpine-sectional";
        const isChair = item.model === "alpine-lounge-chair";
        const targetColor = isSofa ? sofaColor : isChair ? chairColor : null;

        return (
          <Clone
            key={item.id}
            object={scene}
            position={item.position}
            rotation={[0, item.rotation, 0]}
            castShadow
            receiveShadow
            inject={(object) => {
              if (object instanceof Mesh && !Array.isArray(object.material)) {
                if (object.material.name === marble.name) {
                  return <primitive object={marble} attach="material" />;
                }
                if (targetColor && (object.name.toLowerCase().includes("fabric") || object.name.toLowerCase().includes("cushion") || object.name.toLowerCase().includes("sofa") || object.name.toLowerCase().includes("chair"))) {
                  return <meshStandardMaterial color={targetColor} roughness={0.8} />;
                }
              }
              return null;
            }}
          />
        );
      })}
    </group>
  );
}