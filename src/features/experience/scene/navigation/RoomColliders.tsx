import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { roomBoxes, roomCylinders } from "./walk";

export function RoomColliders() {
  return (
    <RigidBody type="fixed" colliders={false}>
      {roomBoxes.map(({ name, center, halfExtents, yaw = 0 }) => (
        <CuboidCollider key={name} name={name} args={halfExtents} position={center} rotation={[0, yaw, 0]} />
      ))}
      {roomCylinders.map(({ name, center, halfHeight, radius }) => (
        <CylinderCollider key={name} name={name} args={[halfHeight, radius]} position={center} />
      ))}
    </RigidBody>
  );
}
