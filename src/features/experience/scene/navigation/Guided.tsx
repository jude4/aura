import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import {
  type Camera, CurvePath, Euler, LineCurve3, MathUtils, PerspectiveCamera,
  QuadraticBezierCurve3, Vector3,
} from "three";
import { viewpoints, type ViewpointId } from "./viewpoints";

type GuidedProps = {
  paused: boolean;
  resetToken: number;
  viewpoint: ViewpointId;
  viewpointRevision: number;
  onViewpointChange: (viewpoint: ViewpointId) => void;
};

const aisleZ = 3.65;

type CameraTravel = {
  tween: gsap.core.Tween;
  duration: number;
  elapsed: number;
  previousFrame: number | null;
};

function tourPath(start: Vector3, end: Vector3) {
  if (start.distanceToSquared(end) < 1e-6) return null;
  // Connect the side approaches along the clear aisle in front of the seating.
  const points = start.x === end.x ? [start, end] : [
    start,
    new Vector3(start.x, 1.68, aisleZ),
    new Vector3(end.x, 1.68, aisleZ),
    end,
  ];
  const path = new CurvePath<Vector3>();
  let nextStart = start;
  for (let index = 1; index < points.length - 1; index++) {
    const previous = points[index - 1];
    const corner = points[index];
    const next = points[index + 1];
    const radius = Math.min(0.22, corner.distanceTo(previous) / 2, corner.distanceTo(next) / 2);
    if (radius < 1e-5) continue;
    const enter = corner.clone().add(previous.clone().sub(corner).setLength(radius));
    const exit = corner.clone().add(next.clone().sub(corner).setLength(radius));
    path.add(new LineCurve3(nextStart, enter));
    path.add(new QuadraticBezierCurve3(enter, corner, exit));
    nextStart = exit;
  }
  path.add(new LineCurve3(nextStart, end));
  return path;
}

function setZoom(camera: Camera, value: number) {
  if (!(camera instanceof PerspectiveCamera)) return;
  camera.zoom = MathUtils.clamp(value, 0.91, 1.62);
  camera.updateProjectionMatrix();
}

function GuidedHotspots({ viewpoint, onViewpointChange }: Pick<GuidedProps, "viewpoint" | "onViewpointChange">) {
  return viewpoints.filter((spot) => spot.id !== viewpoint).map((spot) => (
    <Html key={spot.id} position={spot.hotspot} center occlude zIndexRange={[3, 0]}>
      <button
        type="button"
        aria-label={`Go to ${spot.label}`}
        className="group relative flex size-11 items-center justify-center rounded-full border border-[#e9cda2cc] bg-[#17251fe8] text-[#f6e6cc] shadow-md transition-colors hover:bg-[#374539] focus-visible:bg-[#374539]"
        onClick={(event) => {
          event.stopPropagation();
          onViewpointChange(spot.id);
        }}
      >
        <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full mb-2 hidden whitespace-nowrap rounded-sm border border-[#e9cda266] bg-[#17251ff0] px-2 py-1 text-[0.65rem] group-hover:block group-focus-visible:block"
        >
          {spot.label}
        </span>
      </button>
    </Html>
  ));
}

export function Guided({ paused, resetToken, viewpoint, viewpointRevision, onViewpointChange }: GuidedProps) {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const transition = useRef<CameraTravel | null>(null);
  const lastCamera = useRef<Camera | null>(null);
  const lastReset = useRef(resetToken);

  useLayoutEffect(() => {
    const pose = viewpoints.find((candidate) => candidate.id === viewpoint) ?? viewpoints[0];
    const position = new Vector3(...pose.position);
    const target = new Vector3(...pose.target);
    const initial = camera !== lastCamera.current;
    const resetting = resetToken !== lastReset.current;
    lastCamera.current = camera;
    lastReset.current = resetToken;

    if (initial || resetting || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.copy(position);
      camera.lookAt(target);
      setZoom(camera, 1);
      invalidate();
      return;
    }

    const from = camera.quaternion.clone();
    const aim = camera.clone();
    aim.position.copy(position);
    aim.lookAt(target);
    const to = aim.quaternion;
    const curve = tourPath(camera.position.clone(), position);
    const zoom = camera instanceof PerspectiveCamera ? camera.zoom : 1;
    const progress = { value: 0 };
    const duration = MathUtils.clamp((curve?.getLength() ?? 0) / 5.6, 0.75, 3);
    const animation = gsap.to(progress, {
      value: 1,
      duration,
      ease: "power2.inOut",
      paused: true,
      onUpdate: () => {
        const t = progress.value;
        if (curve) camera.position.copy(curve.getPoint(t));
        camera.quaternion.slerpQuaternions(from, to, t);
        setZoom(camera, MathUtils.lerp(zoom, 1, t));
        invalidate();
      },
    });
    transition.current = { tween: animation, duration, elapsed: 0, previousFrame: null };
    invalidate();

    return () => {
      animation.kill();
      transition.current = null;
    };
  }, [camera, invalidate, resetToken, viewpoint, viewpointRevision]);

  useLayoutEffect(() => {
    if (!transition.current) return;
    transition.current.previousFrame = null;
    if (!paused) invalidate();
  }, [invalidate, paused]);

  useFrame(() => {
    const travel = transition.current;
    if (paused || !travel) return;

    // Use the rendered frame clock so a slow device still reaches the stop
    // within the authored duration. Opening a panel freezes elapsed travel.
    const now = performance.now();
    travel.elapsed += travel.previousFrame === null ? 0 : (now - travel.previousFrame) / 1000;
    travel.previousFrame = now;
    travel.tween.progress(Math.min(1, travel.elapsed / travel.duration));
    if (travel.elapsed >= travel.duration) transition.current = null;
    else invalidate();
  });

  useLayoutEffect(() => () => {
    setZoom(camera, 1);
  }, [camera]);

  useEffect(() => {
    canvas.setAttribute("tabindex", "0");
    canvas.setAttribute("aria-label", "3D living room. Drag or use the arrow keys to look around.");
    if (paused) return;

    const pointers = new Map<number, { x: number; y: number }>();
    const look = new Euler(0, 0, 0, "YXZ");
    const verticalLimit = MathUtils.degToRad(65);
    const transitioning = () => transition.current !== null;

    function turn(yaw: number, pitch: number) {
      look.setFromQuaternion(camera.quaternion, "YXZ");
      look.y += yaw;
      look.x = MathUtils.clamp(look.x + pitch, -verticalLimit, verticalLimit);
      look.z = 0;
      camera.quaternion.setFromEuler(look);
      invalidate();
    }

    function zoomBy(multiplier: number) {
      if (camera instanceof PerspectiveCamera) {
        setZoom(camera, camera.zoom * multiplier);
        invalidate();
      }
    }

    function keyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || transitioning()) return;
      switch (event.key) {
        case "ArrowLeft": turn(0.07, 0); break;
        case "ArrowRight": turn(-0.07, 0); break;
        case "ArrowUp": turn(0, 0.06); break;
        case "ArrowDown": turn(0, -0.06); break;
        case "+":
        case "=": zoomBy(1.09); break;
        case "-": zoomBy(1 / 1.09); break;
        default: return;
      }
      event.preventDefault();
    }

    function pointerDown(event: PointerEvent) {
      if (event.button !== 0 || transitioning() || pointers.size >= 2) return;
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    function pointerMove(event: PointerEvent) {
      const pointer = pointers.get(event.pointerId);
      if (!pointer) return;
      let other: typeof pointer | undefined;
      for (const [id, position] of pointers) {
        if (id !== event.pointerId) other = position;
      }

      const previousX = pointer.x;
      const previousY = pointer.y;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (transitioning()) return;

      if (other) {
        const previousDistance = Math.hypot(previousX - other.x, previousY - other.y);
        const distance = Math.hypot(pointer.x - other.x, pointer.y - other.y);
        if (previousDistance > 8 && distance > 8) zoomBy(distance / previousDistance);
      } else {
        turn((previousX - pointer.x) * 0.003, (previousY - pointer.y) * 0.003);
      }
    }

    function pointerEnd(event: PointerEvent) {
      pointers.delete(event.pointerId);
    }

    function wheel(event: WheelEvent) {
      if (transitioning() || event.ctrlKey) return;
      event.preventDefault();
      zoomBy(Math.exp(-MathUtils.clamp(event.deltaY, -100, 100) * 0.0015));
    }

    canvas.addEventListener("keydown", keyDown);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerEnd);
    canvas.addEventListener("pointercancel", pointerEnd);
    canvas.addEventListener("lostpointercapture", pointerEnd);
    canvas.addEventListener("wheel", wheel, { passive: false });
    return () => {
      canvas.removeEventListener("keydown", keyDown);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerEnd);
      canvas.removeEventListener("pointercancel", pointerEnd);
      canvas.removeEventListener("lostpointercapture", pointerEnd);
      canvas.removeEventListener("wheel", wheel);
      for (const id of pointers.keys()) {
        if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      }
    };
  }, [camera, canvas, invalidate, paused]);

  return paused ? null : <GuidedHotspots viewpoint={viewpoint} onViewpointChange={onViewpointChange} />;
}
