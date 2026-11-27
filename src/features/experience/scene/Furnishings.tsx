import { Clone, useGLTF } from "@react-three/drei";
import { assetUrl } from "@/lib/assets";

const models = [
  "alpine-sectional",
  "alpine-lounge-chair",
  "alpine-coffee-table",
  "alpine-plant",
  "alpine-rug",
].map((model) => assetUrl(`models/${model}.glb`));

export function Furnishings() {
  const [sectional, loungeChair, coffeeTable, plant, rug] = useGLTF(models, false, false);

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
