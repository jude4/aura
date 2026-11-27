import { Clone, useGLTF } from "@react-three/drei";
import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Mesh, MeshPhysicalMaterial, NoColorSpace, SRGBColorSpace, TextureLoader, Vector2 } from "three";
import { assetUrl } from "@/lib/assets";

const models = [
  "alpine-sectional",
  "alpine-lounge-chair",
  "alpine-coffee-table",
  "alpine-plant",
  "alpine-rug",
].map((model) => assetUrl(`models/${model}.glb`));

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
  const [sectional, loungeChair, coffeeTable, plant, rug] = useGLTF(models, false, false);
  const marble = useMarbleFinish();

  return (
    <group name="Living room furnishings">
      <Clone object={rug.scene} position={[-0.21, 0, -0.31]} receiveShadow />
      <Clone object={sectional.scene} position={[-0.05, 0.027, -2.14]} castShadow receiveShadow />
      <Clone
        object={loungeChair.scene}
        position={[-2.8, 0.006, 0.91]}
        rotation-y={1.87}
        castShadow
        receiveShadow
      />
      <Clone
        object={loungeChair.scene}
        position={[-1.75, 0.006, 1.68]}
        rotation-y={2.45}
        castShadow
        receiveShadow
      />
      <Clone
        object={coffeeTable.scene}
        position={[0.08, 0.032, -0.14]}
        rotation-y={-0.08}
        castShadow
        receiveShadow
        inject={(object) => object instanceof Mesh
          && !Array.isArray(object.material)
          && object.material.name === marble.name
          ? <primitive object={marble} attach="material" />
          : null}
      />
      <Clone object={plant.scene} position={[-4.43, 0, -2.14]} rotation-y={0.4} castShadow receiveShadow />
      <Clone
        object={plant.scene}
        position={[3.65, 0, -3.5]}
        rotation-y={2.4}
        scale={0.64}
        castShadow
        receiveShadow
      />
    </group>
  );
}
