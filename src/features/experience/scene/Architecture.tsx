import { Clone, RoundedBox, useGLTF } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import { AdditiveBlending, DoubleSide, type InstancedMesh, Matrix4, type MeshPhysicalMaterialParameters, Quaternion, Shape, Vector3 } from "three";
import { useExperience } from "@/features/experience/store";
import { assetUrl } from "@/lib/assets";
import { GlassMaterial } from "./GlassMaterial";

// ... (rest of the file)

function Curtains() {
  const curtainColor = useExperience((state) => state.curtainColor);
  return (
    <group>
      {/* Curtain geometry implementation */}
      <mesh position={[0, 3, 0]}>
         <planeGeometry args={[6, 6]} />
         <meshStandardMaterial color={curtainColor} transparent opacity={0.8} side={DoubleSide} />
      </mesh>
    </group>
  );
}

type Vector = [number, number, number];
type Finish = MeshPhysicalMaterialParameters;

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

const metal: Finish = { color: "#373632", metalness: 0.59, roughness: 0.43 };
const char: Finish = { color: "#242322", roughness: 0.95 };
const brass: Finish = { color: "#b3976a", metalness: 0.88, roughness: 0.29 };
const brushedBronze: Finish = { color: "#827059", metalness: 0.82, roughness: 0.38 };
const lampStrip: Finish = { color: "#ead7b6", emissive: "#ffe0ad", emissiveIntensity: 1.02 };

function Block({ position, dimensions, finish, castShadow = true }: BlockProps) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow>
      <boxGeometry args={dimensions} />
      <meshPhysicalMaterial {...finish} />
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
      <meshPhysicalMaterial {...finish} />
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

const librarySlats: Instance[] = Array.from({ length: 27 }, (_, index) => {
  const x = 3.49 + index * 0.077;
  const flank = x < 3.80 || x > 5.32;
  return {
    position: [x, flank ? 3.07 : 4.99, -4.05],
    dimensions: [0.042, flank ? 6.14 : 2.36, 0.112],
  };
});

const balconyJoists: Instance[] = Array.from({ length: 29 }, (_, index) => ({
  position: [4.98, 3.605, -3.38 + index * 0.20],
  dimensions: [1.12, 0.048, 0.179],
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
      <Block position={[0, 0.028, 0.102]} dimensions={[width, 0.052, 0.117]} finish={brushedBronze} />
      <Block position={[0, 3.59, 0]} dimensions={[width, 0.125, 0.18]} finish={metal} />
      <Block position={[0, 3.56, 0.089]} dimensions={[width, 0.018, 0.017]} finish={brushedBronze} />
      <Block position={[0, 6.065, 0]} dimensions={[width, 0.12, 0.21]} finish={metal} />
      <mesh position={[0, 3.06, 0.01]}>
        <planeGeometry args={[width, 5.99]} />
        <GlassMaterial />
      </mesh>
    </group>
  );
}

function Gallery({ oak }: { oak: Finish }) {
  const fascia = { ...oak, color: "#988971" };

  return (
    <group name="Upper gallery">
      <Block position={[4.99, 3.75, -0.58]} dimensions={[1.22, 0.25, 5.91]} finish={fascia} />
      <RepeatedBlocks blocks={balconyJoists} finish={oak} />
      <Block position={[4.382, 3.704, -0.58]} dimensions={[0.052, 0.088, 5.91]} finish={metal} />
      <Block position={[4.371, 3.747, -0.58]} dimensions={[0.013, 0.014, 5.89]} finish={brushedBronze} />
      <Block position={[4.391, 3.874, -0.58]} dimensions={[0.064, 0.041, 5.9]} finish={brushedBronze} />
      <Block position={[4.392, 4.896, -0.58]} dimensions={[0.05, 0.042, 5.9]} finish={metal} />
      {[-3.515, -2.064, -0.58, 0.905, 2.36].map((z) => (
        <Block key={z} position={[4.396, 4.39, z]} dimensions={[0.038, 1.03, 0.042]} finish={metal} />
      ))}
      {[-2.795, -1.322, 0.162, 1.638].map((z) => (
        <mesh key={z} position={[4.391, 4.377, z]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.414, 0.995]} />
          <GlassMaterial railing />
        </mesh>
      ))}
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
        <meshStandardMaterial color="#fff0d7" emissive="#ffe5bf" emissiveIntensity={1.65} />
      </mesh>
      <mesh position={[0, -1.775, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.08, 2.08]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={DoubleSide}
          forceSinglePass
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
            void main() {
              float distanceToRing = abs(length(surface - 0.5) * 2.08 - 0.92);
              float halo = 1.0 - smoothstep(0.014, 0.071, distanceToRing);
              gl_FragColor = vec4(0.94, 0.48, 0.18, halo * halo * 0.13);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `}
        />
      </mesh>
    </group>
  );
}

const artworkRidges = [
  { color: "#bab1a0", line: [0.03, 0.11, 0.27, 0.15, 0.28, 0.39, 0.22, 0.19, 0.08] },
  { color: "#a38c73", line: [-0.10, 0.05, 0.11, -0.01, 0.13, 0.18, 0.08, -0.09, 0.01] },
  { color: "#716b5e", line: [-0.19, -0.12, -0.17, -0.08, 0.02, -0.17, -0.22, -0.15, -0.1] },
  { color: "#434b43", line: [-0.27, -0.29, -0.21, -0.25, -0.31, -0.24, -0.18, -0.26, -0.29] },
].map(({ color, line }) => {
  const shape = new Shape();
  shape.moveTo(-0.32, -0.435);
  line.forEach((y, index) => shape.lineTo(-0.32 + index * 0.08, y));
  shape.lineTo(0.32, -0.435);
  shape.closePath();
  return { color, shape };
});

function Artwork({ position }: { position: Vector }) {
  return (
    <group position={position}>
      <Block position={[0, 0, 0]} dimensions={[0.865, 1.14, 0.052]} finish={metal} />
      <Block position={[0, 0, 0.029]} dimensions={[0.825, 1.102, 0.012]} finish={brushedBronze} />
      <Block position={[0, 0, 0.036]} dimensions={[0.797, 1.075, 0.012]} finish={{ color: "#e1d6c3", roughness: 0.94 }} />
      <Block position={[0, 0, 0.043]} dimensions={[0.64, 0.87, 0.006]} finish={{ color: "#d5c3a6", roughness: 0.94 }} />
      <mesh position={[-0.146, 0.237, 0.047]}>
        <circleGeometry args={[0.081, 32]} />
        <meshStandardMaterial color="#b4875e" roughness={0.92} />
      </mesh>
      {artworkRidges.map(({ color, shape }, index) => (
        <mesh key={color} position={[0, 0, 0.048 + index * 0.001]}>
          <shapeGeometry args={[shape]} />
          <meshStandardMaterial color={color} roughness={0.93} />
        </mesh>
      ))}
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
  const hearth = { ...travertine, color: "#c7bca8", clearcoat: 0.09, clearcoatRoughness: 0.51 };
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
      {[0.32, 1.109].map((y) => (
        <Block key={y} position={[0, y, 0.427]} dimensions={[1.67, 0.023, 0.04]} finish={brushedBronze} />
      ))}
      {[-0.823, 0.823].map((x) => (
        <Block key={x} position={[x, 0.714, 0.427]} dimensions={[0.02, 0.775, 0.04]} finish={brushedBronze} />
      ))}
      <Block position={[0, 0.044, 0.37]} dimensions={[2.37, 0.085, 0.58]} finish={metal} />
      <RoundedBox args={[2.61, 0.135, 0.78]} position={[0, 0.143, 0.386]} radius={0.012} smoothness={3} castShadow receiveShadow>
        <meshPhysicalMaterial {...hearth} />
      </RoundedBox>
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
  const lining = { ...oak, color: "#8c8170" };
  const fronts = { ...oak, color: "#c5b49b" };
  const bookColors = ["#918774", "#72786c", "#a29780", "#6c564d", "#b7a990"];
  const shelves = [0.85, 1.48, 2.105, 2.72, 3.38];

  return (
    <group position={[4.56, 0, -4.25]} name="Illuminated oak library">
      <Block position={[0, 1.893, 0.015]} dimensions={[1.55, 3.786, 0.16]} finish={lining} />
      {[-0.747, 0.747].map((x) => (
        <group key={x} position={[x, 1.893, 0.258]}>
          <Block position={[0, 0, 0]} dimensions={[0.065, 3.786, 0.491]} finish={fronts} />
          <Block position={[0, 0, 0.246]} dimensions={[0.024, 3.787, 0.014]} finish={brushedBronze} />
        </group>
      ))}
      <Block position={[0, 0.058, 0.238]} dimensions={[1.426, 0.11, 0.423]} finish={metal} />
      {[-0.366, 0.366].map((x) => (
        <group key={x} position={[x, 0.459, 0.264]}>
          <RoundedBox args={[0.718, 0.726, 0.447]} radius={0.008} smoothness={2} castShadow receiveShadow>
            <meshPhysicalMaterial {...fronts} />
          </RoundedBox>
          <Block position={[x > 0 ? -0.292 : 0.292, 0.166, 0.232]} dimensions={[0.012, 0.192, 0.024]} finish={brushedBronze} />
        </group>
      ))}
      {[...shelves, 3.761].map((y) => (
        <group key={y} position={[0, y, 0.263]}>
          <Block position={[0, 0, 0]} dimensions={[1.425, 0.064, 0.444]} finish={fronts} />
          <Block position={[0, -0.024, 0.216]} dimensions={[1.427, 0.015, 0.013]} finish={metal} />
          <Block position={[0, -0.034, 0.127]} dimensions={[1.335, 0.008, 0.018]} finish={lampStrip} castShadow={false} />
        </group>
      ))}
      {[1.348, 2.571, 3.614].map((y) => (
        <pointLight key={y} position={[0, y, 0.371]} color="#ffdbad" intensity={0.55} distance={1.18} />
      ))}
      {[0.883, 2.138, 3.413].map((y, row) => (
        <group key={y} position={[row % 2 ? -0.03 : -0.52, y, 0.262]}>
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
      {[1.513, 2.753].map((y, index) => (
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
      <Clone object={flowers.scene} position={[0.45, 2.138, 0.287]} scale={1.65} />
    </group>
  );
}

export function Architecture({ materials }: { materials: ArchitectureMaterials }) {
  const { oak, panel, concrete, travertine } = materials;
  const wallColor = useExperience((state) => state.wallColor);
  const floorColor = useExperience((state) => state.floorColor);

  const customPanel = { ...panel, color: wallColor };
  const customOak = { ...oak, color: floorColor };

  const ceiling = { ...customPanel, color: "#baad98", clearcoat: 0.06, clearcoatRoughness: 0.67 };
  const slats = { ...customPanel, color: "#bfaf95" };
  const concreteJoint = { color: "#897e70", roughness: 1 };

  return (
    <>
      <Block position={[0, -0.13, 0]} dimensions={[11.38, 0.22, 8.96]} finish={metal} castShadow={false} />
      <Block position={[0, -0.046, 0]} dimensions={[11.2, 0.092, 8.8]} finish={customOak} castShadow={false} />
      <Block position={[0, 6.3, 0]} dimensions={[11.42, 0.13, 9.04]} finish={customPanel} castShadow={false} />
      <RepeatedBlocks blocks={ceilingPlanks} finish={ceiling} />
      {[-4.61, -2.31, 0, 2.31, 4.61].map((x) => (
        <Block key={x} position={[x, 6.025, 0]} dimensions={[0.196, 0.242, 8.9]} finish={customPanel} castShadow={false} />
      ))}
      <group position={[-2.475, 0, -4.42]}>
        <Glazing width={6.25} bays={4} />
      </group>
      <group position={[-5.6, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Glazing width={8.84} bays={5} />
      </group>
      <Block position={[5.62, 3.08, 0]} dimensions={[0.24, 6.16, 8.9]} finish={concrete} castShadow={false} />
      {[-2.98, -0.75, 1.21].map((z) => (
        <Block key={z} position={[5.497, 3.06, z]} dimensions={[0.004, 6.12, 0.009]} finish={metal} castShadow={false} />
      ))}
      <Block position={[5.502, 0.054, 0]} dimensions={[0.027, 0.108, 8.83]} finish={metal} />
      <Block position={[5.484, 3.08, 2.82]} dimensions={[0.071, 6.16, 3.15]} finish={customPanel} castShadow={false} />
      <RepeatedBlocks blocks={wallSlats} finish={slats} />
      <Block position={[3.112, 3.08, -4.44]} dimensions={[4.96, 6.16, 0.22]} finish={concrete} />
      <Block position={[0.859, 3.08, -4.286]} dimensions={[0.433, 6.16, 0.38]} finish={concrete} />
      {[1.234, 2.467, 3.7, 4.934].map((y) => (
        <Block key={y} position={[0.86, y, -4.093]} dimensions={[0.429, 0.009, 0.006]} finish={concreteJoint} castShadow={false} />
      ))}
      <Block position={[4.506, 3.079, -4.293]} dimensions={[2.138, 6.151, 0.21]} finish={ceiling} />
      <RepeatedBlocks blocks={librarySlats} finish={slats} castShadow />
      <Fireplace travertine={travertine} />
      <Bookcase oak={customPanel} />
      <Gallery oak={ceiling} />
      <Pendant />
      <Curtains />
    </>
  );
}
