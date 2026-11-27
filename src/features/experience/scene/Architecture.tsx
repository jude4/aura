import type { ThreeElements } from "@react-three/fiber";
import { Clone, useGLTF } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import { AdditiveBlending, type InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";

import { assetUrl } from "@/lib/assets";

type Vector = [number, number, number];
type Finish = ThreeElements["meshStandardMaterial"];

type BlockProps = {
  position: Vector;
  dimensions: Vector;
  finish: Finish;
  castShadow?: boolean;
};

export type ArchitectureMaterials = {
  oak: Finish;
  panel: Finish;
  travertine: Finish;
  concrete: Finish;
};

const metal: Finish = { color: "#302d28", metalness: 0.44, roughness: 0.43 };
const char: Finish = { color: "#242322", roughness: 0.95 };
const brass: Finish = { color: "#9d744b", metalness: 0.66, roughness: 0.46 };

function Block({ position, dimensions, finish, castShadow = true }: BlockProps) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow>
      <boxGeometry args={dimensions} />
      <meshStandardMaterial {...finish} />
    </mesh>
  );
}

type Instance = {
  position: Vector;
  dimensions: Vector;
};

function RepeatedBlocks({
  blocks,
  finish,
  castShadow = false,
}: {
  blocks: Instance[];
  finish: Finish;
  castShadow?: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const instanceMesh = mesh.current;
    if (!instanceMesh) return;

    const matrix = new Matrix4();
    const position = new Vector3();
    const size = new Vector3();
    const rotation = new Quaternion();
    blocks.forEach((block, index) => {
      position.fromArray(block.position);
      size.fromArray(block.dimensions);
      instanceMesh.setMatrixAt(index, matrix.compose(position, rotation, size));
    });
    instanceMesh.instanceMatrix.needsUpdate = true;
    instanceMesh.computeBoundingSphere();
  }, [blocks]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} castShadow={castShadow} receiveShadow>
      <boxGeometry />
      <meshStandardMaterial {...finish} />
    </instancedMesh>
  );
}

const ceilingPlanks: Instance[] = Array.from({ length: 46 }, (_, row) => ({
  position: [0, 6.19, -4.48 + (row + 0.5) * 0.195],
  dimensions: [11.36, 0.16, 0.191],
}));

const wallSlats: Instance[] = Array.from({ length: 24 }, (_, index) => ({
  position: [5.46, 3.08, 1.21 + index * 0.128],
  dimensions: [0.105, 6.16, 0.073],
}));

function Glazing({ width, bays }: { width: number; bays: number }) {
  const interval = width / bays;

  return (
    <group>
      {Array.from({ length: bays + 1 }, (_, index) => (
        <group key={index} position={[-width / 2 + index * interval, 0, 0]}>
          <Block position={[0, 3.04, 0]} dimensions={[0.078, 6.08, 0.145]} finish={metal} />
          <Block position={[0, 3.04, 0.076]} dimensions={[0.029, 6.08, 0.019]} finish={metal} />
        </group>
      ))}
      <Block position={[0, 0.066, 0]} dimensions={[width, 0.132, 0.19]} finish={metal} />
      <Block position={[0, 3.59, 0]} dimensions={[width, 0.096, 0.15]} finish={metal} />
      <Block position={[0, 6.065, 0]} dimensions={[width, 0.12, 0.19]} finish={metal} />
      <mesh position={[0, 3.06, 0.01]}>
        <planeGeometry args={[width, 5.99]} />
        <meshBasicMaterial color="#c7dfeb" opacity={0.043} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Pendant() {
  return (
    <group position={[-0.55, 6.1, -0.63]}>
      <mesh>
        <cylinderGeometry args={[0.18, 0.18, 0.054, 20]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, -0.86, 0]} rotation={[0, 0, x * 1.04]}>
          <cylinderGeometry args={[0.011, 0.011, 1.91, 8]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      ))}
      <mesh position={[0, -1.73, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.92, 0.036, 12, 72]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, -1.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.015, 8, 72]} />
        <meshStandardMaterial color="#fff0d7" emissive="#ffd193" emissiveIntensity={1.75} />
      </mesh>
    </group>
  );
}

function Artwork({ position }: { position: Vector }) {
  return (
    <group position={position}>
      <Block position={[0, 0, 0]} dimensions={[0.85, 1.13, 0.035]} finish={metal} />
      <Block position={[0, 0, 0.021]} dimensions={[0.799, 1.076, 0.014]} finish={{ color: "#d0c1a9", roughness: 0.92 }} />
      <mesh position={[-0.158, 0.1, 0.031]} scale={[0.8, 1, 1]} rotation={[0, 0, -0.3]}>
        <circleGeometry args={[0.218, 28]} />
        <meshStandardMaterial color="#765241" roughness={0.91} />
      </mesh>
      <mesh position={[0.04, -0.146, 0.031]} rotation={[0, 0, 0.25]}>
        <planeGeometry args={[0.52, 0.29]} />
        <meshStandardMaterial color="#5f635b" roughness={0.92} />
      </mesh>
      <mesh position={[0.17, 0.136, 0.033]} rotation={[0, 0, -0.31]}>
        <planeGeometry args={[0.11, 0.53]} />
        <meshStandardMaterial color="#a38a64" roughness={0.92} />
      </mesh>
    </group>
  );
}

function FireGlow() {
  return (
    <mesh position={[0, 0.525, 0.305]}>
      <planeGeometry args={[1.32, 0.42]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={`
          varying vec2 surface;

          void main() {
            surface = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 surface;

          float tongue(float root, float height, float lean) {
            float y = surface.y / height;
            float centerline = root + lean * y * y + sin(y * 8.0 + root * 17.0) * y * 0.014;
            float width = 0.067 * max(0.0, 1.0 - y) + 0.006;
            float body = 1.0 - smoothstep(0.38, 1.15, abs(surface.x - centerline) / width);
            return body * (1.0 - smoothstep(0.62, 1.0, y));
          }

          void main() {
            float heat = tongue(0.23, 0.46, 0.065)
              + tongue(0.38, 0.73, -0.052)
              + tongue(0.48, 0.59, 0.041)
              + tongue(0.60, 0.90, 0.071)
              + tongue(0.74, 0.59, -0.046);
            vec3 base = vec3(1.0, 0.54, 0.10);
            vec3 edge = vec3(0.92, 0.16, 0.023);
            vec3 color = mix(base, edge, smoothstep(0.1, 0.82, surface.y));
            gl_FragColor = vec4(color, min(heat * 0.8, 0.85));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}
      />
    </mesh>
  );
}

function Fireplace({ travertine }: { travertine: Finish }) {
  const hearth = { ...travertine, color: "#a89a85" };
  const joints = { color: "#8a7f70", roughness: 1 };

  return (
    <group position={[2.24, 0, -4.29]}>
      <Block position={[0, 3.08, 0]} dimensions={[2.3, 6.16, 0.26]} finish={joints} />
      {Array.from({ length: 9 }, (_, index) => (
        <Block
          key={index}
          position={[0, 1.14 + (index + 0.5) * 0.556, 0.245]}
          dimensions={[2.3, 0.552, 0.35]}
          finish={travertine}
        />
      ))}
      <Block position={[0, 0.15, 0.24]} dimensions={[2.3, 0.3, 0.36]} finish={travertine} />
      {[-0.99, 0.99].map((x) => (
        <Block key={x} position={[x, 0.72, 0.24]} dimensions={[0.321, 0.84, 0.36]} finish={travertine} />
      ))}
      <Block position={[0, 0.7, 0.151]} dimensions={[1.66, 0.83, 0.08]} finish={char} />
      <Block position={[0, 0.295, 0.331]} dimensions={[1.66, 0.06, 0.337]} finish={metal} />
      <Block position={[0, 0.15, 0.34]} dimensions={[2.59, 0.13, 0.65]} finish={hearth} />
      <mesh position={[0.02, 0.357, 0.277]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.046, 0.067, 1.05, 10]} />
        <meshStandardMaterial color="#482d1d" roughness={0.97} />
      </mesh>
      <mesh position={[-0.12, 0.406, 0.224]} rotation={[0.17, 0.14, -Math.PI / 2]}>
        <cylinderGeometry args={[0.042, 0.055, 0.8, 9]} />
        <meshStandardMaterial color="#523627" roughness={0.96} />
      </mesh>
      {[-0.55, -0.21, 0.17, 0.49].map((x, index) => (
        <mesh key={x} position={[x, 0.336 + (index % 2) * 0.023, 0.32]} scale={[1.25, 0.55, 0.68]}>
          <dodecahedronGeometry args={[0.055, 0]} />
          <meshStandardMaterial color="#8b5232" emissive="#cd541f" emissiveIntensity={0.64} roughness={1} />
        </mesh>
      ))}
      <FireGlow />
      <pointLight position={[0, 0.52, 0.52]} color="#ff9d4e" intensity={0.55} distance={1.75} />
      <Artwork position={[0.11, 2.68, 0.428]} />
    </group>
  );
}

function Bookcase({ oak }: { oak: Finish }) {
  const flowers = useGLTF(assetUrl("models/third-party/glass-vase-flowers.glb"), false, false);
  const lining = { ...oak, color: "#6b4d39" };
  const fronts = { ...oak, color: "#ac8863" };
  const bookColors = ["#918774", "#72786c", "#a29780", "#6c564d", "#b7a990"];

  return (
    <group position={[4.23, 0, -4.25]}>
      <Block position={[0, 3.06, 0.01]} dimensions={[1.62, 6.12, 0.16]} finish={lining} />
      {[-0.8, 0.8].map((x) => (
        <Block key={x} position={[x, 3.06, 0.255]} dimensions={[0.082, 6.12, 0.49]} finish={fronts} />
      ))}
      <Block position={[0, 0.43, 0.25]} dimensions={[1.53, 0.86, 0.46]} finish={fronts} />
      <Block position={[0, 0.43, 0.482]} dimensions={[0.012, 0.673, 0.01]} finish={lining} />
      {[0.88, 1.52, 2.18, 2.78, 3.44, 4.18, 4.98, 5.68].map((y) => (
        <Block key={y} position={[0, y, 0.245]} dimensions={[1.52, 0.062, 0.42]} finish={fronts} />
      ))}
      {[0.91, 2.21, 3.47, 4.21].map((y, row) => (
        <group key={y} position={[row % 2 ? 0.03 : -0.52, y, 0.262]}>
          {bookColors.map((color, index) => {
            const height = 0.2 + ((index + row) % 3) * 0.043;
            return (
              <Block
                key={color}
                position={[index * 0.095, height / 2, (index % 3) * 0.013]}
                dimensions={[0.076 + (index % 2) * 0.014, height, 0.14]}
                finish={{ color, roughness: 0.86 }}
              />
            );
          })}
        </group>
      ))}
      {[1.553, 2.813, 5.01].map((y, index) => (
        <group key={y} position={[index % 2 ? -0.43 : 0.28, y, 0.234]}>
          <mesh position={[0, 0.127, 0]} castShadow>
            <sphereGeometry args={[0.126, 20, 14]} />
            <meshStandardMaterial color={index % 2 ? "#7c8273" : "#beb3a3"} roughness={0.67} />
          </mesh>
          <mesh position={[0, 0.23, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.069, 0.075, 15]} />
            <meshStandardMaterial color={index % 2 ? "#7c8273" : "#beb3a3"} roughness={0.67} />
          </mesh>
        </group>
      ))}
      <Clone object={flowers.scene} position={[0.26, 2.211, 0.288]} scale={1.75} />
    </group>
  );
}

export function Architecture({ materials }: { materials: ArchitectureMaterials }) {
  const { oak, panel, concrete, travertine } = materials;
  const ceiling = { ...panel, color: "#9a7d60" };

  return (
    <>
      <Block position={[0, -0.13, 0]} dimensions={[11.38, 0.22, 8.96]} finish={metal} castShadow={false} />
      <Block position={[0, -0.046, 0]} dimensions={[11.2, 0.092, 8.8]} finish={oak} castShadow={false} />
      <Block position={[0, 6.3, 0]} dimensions={[11.42, 0.13, 9.04]} finish={panel} castShadow={false} />
      <RepeatedBlocks blocks={ceilingPlanks} finish={ceiling} />
      {[-4.61, -2.31, 0, 2.31, 4.61].map((x) => (
        <Block key={x} position={[x, 6.025, 0]} dimensions={[0.196, 0.242, 8.9]} finish={panel} castShadow={false} />
      ))}
      <group position={[-2.244, 0, -4.42]}>
        <Glazing width={6.712} bays={4} />
      </group>
      <group position={[-5.6, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Glazing width={8.84} bays={5} />
      </group>
      <Block position={[5.62, 3.08, 0]} dimensions={[0.24, 6.16, 8.9]} finish={concrete} castShadow={false} />
      {[-2.98, -0.75, 1.21].map((z) => (
        <Block key={z} position={[5.497, 3.06, z]} dimensions={[0.004, 6.12, 0.009]} finish={metal} castShadow={false} />
      ))}
      <Block position={[5.502, 0.054, 0]} dimensions={[0.027, 0.108, 8.83]} finish={metal} />
      <Block position={[5.484, 3.08, 2.82]} dimensions={[0.071, 6.16, 3.15]} finish={panel} castShadow={false} />
      <RepeatedBlocks blocks={wallSlats} finish={ceiling} />
      <Block position={[3.35, 3.08, -4.44]} dimensions={[4.48, 6.16, 0.22]} finish={concrete} />
      <Fireplace travertine={travertine} />
      <Bookcase oak={panel} />
      <Pendant />
    </>
  );
}
