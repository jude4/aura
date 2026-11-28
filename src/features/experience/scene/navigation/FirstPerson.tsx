import { useFrame, useThree } from "@react-three/fiber";
import {
  CapsuleCollider,
  Physics,
  RigidBody,
  type RapierCollider,
  type RapierRigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier";
import { useEffect, useLayoutEffect, useRef } from "react";
import { MathUtils } from "three";
import { RoomColliders } from "./RoomColliders";
import { player, walkDisplacement, walkStep, type WalkDirection } from "./walk";

type FirstPersonProps = {
  paused: boolean;
  resetToken: number;
  speed: number;
  touchMove: WalkDirection;
};

const walkingKeys = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight",
]);

function WalkCamera({ paused, resetToken, speed, touchMove }: FirstPersonProps) {
  const body = useRef<RapierRigidBody>(null);
  const capsule = useRef<RapierCollider>(null);
  const { world, step } = useRapier();
  const controller = useRef<ReturnType<typeof world.createCharacterController> | null>(null);
  const { gl, get, invalidate } = useThree();
  const canvas = gl.domElement;
  const input = useRef({
    keys: new Set<string>(),
    yaw: player.yaw,
    pitch: player.pitch,
    grounded: false,
    running: false,
    velocity: { x: 0, z: 0, falling: 0 },
  });

  useLayoutEffect(() => {
    const character = world.createCharacterController(player.padding);
    character.enableSnapToGround(player.groundSnap);
    controller.current = character;

    return () => {
      controller.current = null;
      world.removeCharacterController(character);
    };
  }, [world]);

  useLayoutEffect(() => {
    const state = input.current;
    const spawn = { x: player.spawn[0], y: player.spawn[1], z: player.spawn[2] };
    body.current?.setTranslation(spawn, true);
    body.current?.setNextKinematicTranslation(spawn);
    world.propagateModifiedBodyPositionsToColliders();
    state.keys.clear();
    state.yaw = player.yaw;
    state.pitch = player.pitch;
    state.velocity = { x: 0, z: 0, falling: 0 };
    state.grounded = false;
    state.running = false;

    const camera = get().camera;
    camera.position.set(spawn.x, spawn.y + player.eyeOffset, spawn.z);
    camera.rotation.set(state.pitch, state.yaw, 0, "YXZ");
    invalidate();
  }, [get, invalidate, resetToken, world]);

  useEffect(() => {
    if (!paused && (touchMove.x !== 0 || touchMove.y !== 0)) invalidate();
  }, [invalidate, paused, touchMove.x, touchMove.y]);

  useEffect(() => {
    const state = input.current;
    let drag: { id: number; x: number; y: number } | undefined;
    canvas.setAttribute("tabindex", "0");
    canvas.setAttribute("aria-label", "3D room. Use WASD or arrow keys to walk and drag to look.");

    function clearInput() {
      state.keys.clear();
      state.velocity.x = 0;
      state.velocity.z = 0;
      state.running = false;
      if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
      drag = undefined;
    }

    function releaseLock() {
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    }

    if (paused) {
      clearInput();
      releaseLock();
      return;
    }

    function keyDown(event: KeyboardEvent) {
      const hasViewFocus = document.activeElement === canvas || document.pointerLockElement === canvas;
      if (!hasViewFocus || !walkingKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      if (event.repeat && !state.keys.has(event.code)) return;
      state.keys.add(event.code);
      invalidate();
    }

    function keyUp(event: KeyboardEvent) {
      if (state.keys.delete(event.code)) invalidate();
    }

    function pointerDown(event: PointerEvent) {
      if (drag || event.button !== 0 || document.pointerLockElement === canvas) return;
      canvas.focus({ preventScroll: true });
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    }

    function pointerUp(event: PointerEvent) {
      if (event.pointerId === drag?.id) drag = undefined;
    }

    function look(deltaX: number, deltaY: number) {
      state.yaw -= deltaX * 0.0026;
      state.pitch = MathUtils.clamp(state.pitch - deltaY * 0.0026, -1.39, 1.39);
      invalidate();
    }

    function pointerMove(event: PointerEvent) {
      if (event.pointerId !== drag?.id) return;
      look(event.clientX - drag.x, event.clientY - drag.y);
      drag.x = event.clientX;
      drag.y = event.clientY;
    }

    function lockedMouseMove(event: MouseEvent) {
      if (document.pointerLockElement === canvas) look(event.movementX, event.movementY);
    }

    function blur() {
      clearInput();
      releaseLock();
      invalidate();
    }

    function visibilityChange() {
      if (document.hidden) blur();
    }

    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", blur);
    document.addEventListener("mousemove", lockedMouseMove);
    document.addEventListener("pointerlockchange", clearInput);
    document.addEventListener("visibilitychange", visibilityChange);
    canvas.addEventListener("blur", clearInput);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("lostpointercapture", pointerUp);

    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", blur);
      document.removeEventListener("mousemove", lockedMouseMove);
      document.removeEventListener("pointerlockchange", clearInput);
      document.removeEventListener("visibilitychange", visibilityChange);
      canvas.removeEventListener("blur", clearInput);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerUp);
      canvas.removeEventListener("lostpointercapture", pointerUp);
      clearInput();
      releaseLock();
    };
  }, [canvas, invalidate, paused]);

  function movement(): WalkDirection {
    const { keys } = input.current;
    const right = Number(keys.has("KeyD") || keys.has("ArrowRight"));
    const left = Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    const forward = Number(keys.has("KeyW") || keys.has("ArrowUp"));
    const back = Number(keys.has("KeyS") || keys.has("ArrowDown"));

    return { x: right - left + touchMove.x, y: forward - back + touchMove.y };
  }

  useBeforePhysicsStep(() => {
    const rigidBody = body.current;
    const collider = capsule.current;
    const character = controller.current;
    if (!rigidBody || !collider || !character) return;

    const state = input.current;
    const requested = walkDisplacement(state.velocity, movement(), state.yaw, speed, state.grounded);
    character.computeColliderMovement(collider, requested);
    state.grounded = character.computedGrounded();
    const { x, y, z } = character.computedMovement();
    const current = rigidBody.translation();

    rigidBody.setNextKinematicTranslation({ x: current.x + x, y: current.y + y, z: current.z + z });
  });

  useFrame(({ camera }, delta) => {
    const rigidBody = body.current;
    if (!rigidBody) return;
    const state = input.current;
    const requested = movement();
    const isMoving = () => requested.x !== 0 || requested.y !== 0
      || state.velocity.x !== 0 || state.velocity.z !== 0 || !state.grounded;

    if (!paused && isMoving()) {
      // A demand-rendered frame can follow a long idle period. Begin with one
      // tick, then cap catch-up so slow frames remain stable.
      step(state.running ? Math.min(delta, 0.15) : walkStep);
      state.running = isMoving();
      if (state.running) invalidate();
    }

    const position = rigidBody.translation();
    camera.position.set(position.x, position.y + player.eyeOffset, position.z);
    camera.rotation.set(state.pitch, state.yaw, 0, "YXZ");
  }, -1);

  return (
    <RigidBody ref={body} position={player.spawn} type="kinematicPosition" colliders={false}>
      <CapsuleCollider ref={capsule} args={[player.capsuleHalfHeight, player.radius]} />
    </RigidBody>
  );
}

export function FirstPerson(props: FirstPersonProps) {
  return (
    <Physics colliders={false} timeStep={walkStep} paused interpolate={false}>
      <RoomColliders />
      <WalkCamera {...props} />
    </Physics>
  );
}
