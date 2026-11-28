import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import {
  player,
  roomBoxes,
  roomCylinders,
  walkDisplacement,
  walkStep,
} from "../src/features/experience/scene/navigation/walk.ts";

const require = createRequire(import.meta.url);
const rapier = createRequire(require.resolve("@react-three/rapier"))("@dimforge/rapier3d-compat");
await rapier.init();

const still = { x: 0, y: 0 };
const forward = { x: 0, y: 1 };

function simulate({ start, direction = still, yaw = 0, ticks = 180 }) {
  const world = new rapier.World({ x: 0, y: -player.gravity, z: 0 });
  world.timestep = walkStep;

  try {
    const shell = world.createRigidBody(rapier.RigidBodyDesc.fixed());
    const names = new Map();
    const fixedColliders = [];

    for (const { name, center, halfExtents, yaw = 0 } of roomBoxes) {
      const box = rapier.ColliderDesc.cuboid(...halfExtents)
        .setTranslation(...center)
        .setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) });
      const collider = world.createCollider(box, shell);
      names.set(collider.handle, name);
      fixedColliders.push(collider);
    }
    for (const { name, center, halfHeight, radius } of roomCylinders) {
      const cylinder = rapier.ColliderDesc.cylinder(halfHeight, radius).setTranslation(...center);
      const collider = world.createCollider(cylinder, shell);
      names.set(collider.handle, name);
      fixedColliders.push(collider);
    }

    const body = world.createRigidBody(rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(...start));
    const capsule = world.createCollider(rapier.ColliderDesc.capsule(player.capsuleHalfHeight, player.radius), body);
    const controller = world.createCharacterController(player.padding);
    controller.enableSnapToGround(player.groundSnap);
    const velocity = { x: 0, z: 0, falling: 0 };
    const contacts = new Set();
    const speedByTick = [];
    let grounded = false;
    world.step();

    for (let tick = 0; tick < ticks; tick += 1) {
      const input = typeof direction === "function" ? direction(tick) : direction;
      const requested = walkDisplacement(velocity, input, yaw, 2.15, grounded);
      controller.computeColliderMovement(capsule, requested);
      for (let index = 0; index < controller.numComputedCollisions(); index += 1) {
        contacts.add(names.get(controller.computedCollision(index)?.collider?.handle));
      }

      grounded = controller.computedGrounded();
      const { x, y, z } = body.translation();
      const move = controller.computedMovement();
      body.setNextKinematicTranslation({ x: x + move.x, y: y + move.y, z: z + move.z });
      world.step();
      const position = body.translation();
      for (const obstacle of fixedColliders) {
        const contact = obstacle.contactShape(capsule.shape, position, capsule.rotation(), 0.01);
        assert.ok(!contact || contact.distance > -0.004, names.get(obstacle.handle));
      }
      speedByTick.push(Math.hypot(velocity.x, velocity.z));
    }

    return { position: body.translation(), grounded, contacts, speedByTick };
  } finally {
    world.free();
  }
}

test("gravity settles the capsule on the floor at walking eye height", () => {
  const result = simulate({ start: [3.25, 2.05, 3.52] });
  assert.ok(result.grounded);
  assert.ok(result.contacts.has("Floor"));
  assert.ok(Math.abs(result.position.y + player.eyeOffset - 1.668) < 0.007);
});

test("movement accelerates, decelerates, and stops when the input is released", () => {
  const { speedByTick } = simulate({
    start: [2.7, player.spawn[1], 3.52],
    direction: (tick) => tick < 35 ? forward : still,
    ticks: 90,
  });
  assert.ok(speedByTick[0] > 0 && speedByTick[0] < 0.5);
  assert.ok(speedByTick[34] > 2);
  assert.ok(speedByTick[35] < speedByTick[34] && speedByTick[35] > 0);
  assert.equal(speedByTick.at(-1), 0);
});

const collisionCases = [
  ["West glazing", [0, 3.2], { x: -1, y: 0 }, "x", -5.307],
  ["East wall and panels", [1.5, 2.9], { x: 1, y: 0 }, "x", 5.162],
  ["North glazing and wall", [-3.7, -0.8], forward, "z", -4.122],
  ["South floor edge", [3.25, 2.3], { x: 0, y: -1 }, "z", 4.142],
  ["Sectional sofa", [1.55, -0.85], forward, "z", -1.302],
  ["Chaise", [-1.49, 0.25], forward, "z", -0.672],
  ["Coffee table", [0.08, 1.18], forward, "z", 0.55],
  ["Window lounge chair", [-2.84, 2.55], forward, "z", 1.54],
  ["Near lounge chair", [-1.776, 3.5], forward],
  ["Window planter", [-4.43, -0.8], forward],
  ["Bookcase planter", [3.65, -2], forward],
  ["Hearth", [3.15, -2.5], forward, "z", -3.252],
  ["Bookcase", [4.56, -2.2], forward, "z", -3.462],
];

for (const [obstacle, [x, z], direction, axis, limit] of collisionCases) {
  test(`the capsule hits ${obstacle} and stays grounded`, () => {
    const result = simulate({ start: [x, player.spawn[1], z], direction, ticks: 230 });
    assert.ok(result.contacts.has(obstacle), `contacts: ${[...result.contacts]}`);
    if (axis) assert.ok(Math.abs(result.position[axis] - limit) < 0.11, JSON.stringify(result.position));
    assert.ok(result.grounded && result.position.y < 0.93);
  });
}

test("a glancing wall collision preserves movement parallel to the wall", () => {
  const result = simulate({
    start: [5, player.spawn[1], 2.5],
    direction: { x: 1, y: 1 },
    ticks: 85,
  });
  assert.ok(result.contacts.has("East wall and panels"));
  assert.ok(Math.abs(result.position.x - 5.162) < 0.04 && result.position.z < 0.9);
});
