export type WalkDirection = { x: number; y: number };
type Point = [number, number, number];

type Box = {
  name: string;
  center: Point;
  halfExtents: Point;
  yaw?: number;
};

export const roomBoxes: Box[] = [
  { name: "Floor", center: [0, -0.12, 0], halfExtents: [5.6, 0.12, 4.4] },
  { name: "West glazing", center: [-5.64, 3.1, 0], halfExtents: [0.075, 3.1, 4.54] },
  { name: "North glazing and wall", center: [0, 3.1, -4.46], halfExtents: [5.7, 3.1, 0.08] },
  { name: "East wall and panels", center: [5.56, 3.1, 0], halfExtents: [0.14, 3.1, 4.54] },
  { name: "South floor edge", center: [0, 3.1, 4.47], halfExtents: [5.7, 3.1, 0.07] },
  { name: "Fireplace pier", center: [0.86, 3.08, -4.29], halfExtents: [0.22, 3.08, 0.19] },
  { name: "Hearth", center: [2.24, 0.26, -3.92], halfExtents: [1.305, 0.26, 0.41] },
  { name: "Fireplace", center: [2.24, 3.08, -4.1], halfExtents: [1.15, 3.08, 0.26] },
  { name: "Bookcase", center: [4.56, 1.9, -4.03], halfExtents: [0.8, 1.9, 0.31] },
  { name: "Sectional sofa", center: [-0.044, 0.48, -2.16], halfExtents: [2.18, 0.48, 0.6] },
  { name: "Chaise", center: [-1.485, 0.26, -1.73], halfExtents: [0.67, 0.26, 0.8] },
  { name: "Coffee table", center: [0.08, 0.22, -0.14], halfExtents: [0.91, 0.22, 0.48], yaw: -0.08 },
  { name: "Window lounge chair", center: [-2.84, 0.41, 0.92], halfExtents: [0.43, 0.41, 0.43], yaw: 1.87 },
  { name: "Near lounge chair", center: [-1.776, 0.41, 1.711], halfExtents: [0.43, 0.41, 0.43], yaw: 2.45 },
];

export const roomCylinders: { name: string; center: Point; halfHeight: number; radius: number }[] = [
  { name: "Window planter", center: [-4.43, 0.22, -2.14], halfHeight: 0.22, radius: 0.3 },
  { name: "Bookcase planter", center: [3.65, 0.141, -3.5], halfHeight: 0.141, radius: 0.192 },
];

export const walkStep = 1 / 60;
const radius = 0.24;
const capsuleHalfHeight = 0.66;
const padding = 0.018;

export const player = {
  radius,
  capsuleHalfHeight,
  eyeOffset: 0.75,
  padding,
  gravity: 9.81,
  groundSnap: 0.12,
  spawn: [3.25, radius + capsuleHalfHeight + padding, 3.52] as Point,
  yaw: Math.atan2(3.25 - 0.05, 3.52 + 1.55),
  pitch: 0.012,
};

export type WalkVelocity = { x: number; z: number; falling: number };

export function walkDisplacement(
  velocity: WalkVelocity,
  direction: WalkDirection,
  yaw: number,
  speed: number,
  grounded: boolean,
) {
  const length = Math.hypot(direction.x, direction.y);
  const strength = speed / Math.max(1, length);
  const sine = Math.sin(yaw);
  const cosine = Math.cos(yaw);
  const response = 1 - Math.exp(-(length > 0 ? 11 : 14) * walkStep);

  velocity.x += ((direction.x * cosine - direction.y * sine) * strength - velocity.x) * response;
  velocity.z += ((-direction.x * sine - direction.y * cosine) * strength - velocity.z) * response;

  if (length === 0 && Math.hypot(velocity.x, velocity.z) < 0.015) {
    velocity.x = 0;
    velocity.z = 0;
  }

  velocity.falling = Math.max(-12, (grounded ? 0 : velocity.falling) - player.gravity * walkStep);
  return {
    x: velocity.x * walkStep,
    y: velocity.falling * walkStep,
    z: velocity.z * walkStep,
  };
}
