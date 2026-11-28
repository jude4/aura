"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import styles from "./touch-movement.module.css";

const directions = [
  { id: "forward", label: "Move forward", icon: ChevronUp },
  { id: "left", label: "Move left", icon: ChevronLeft },
  { id: "right", label: "Move right", icon: ChevronRight },
  { id: "back", label: "Move backward", icon: ChevronDown },
] as const;

type Direction = (typeof directions)[number]["id"];
type Move = { x: number; y: number };
type Press = {
  direction: Direction;
  target: HTMLButtonElement;
  pointerId?: number;
};

type TouchMovementProps = {
  disabled: boolean;
  onMove: (move: Move) => void;
};

const activationKeys = [" ", "Enter"];

export function TouchMovement({ disabled, onMove }: TouchMovementProps) {
  const active = useRef(new Map<string, Press>());
  const publish = useRef(onMove);

  useLayoutEffect(() => {
    publish.current = onMove;
  }, [onMove]);

  const publishMovement = useCallback(() => {
    const held = new Set([...active.current.values()].map(({ direction }) => direction));
    const x = Number(held.has("right")) - Number(held.has("left"));
    const y = Number(held.has("forward")) - Number(held.has("back"));
    const length = Math.hypot(x, y) || 1;
    publish.current({ x: x / length, y: y / length });
  }, []);

  const stop = useCallback((id: string) => {
    if (active.current.delete(id)) publishMovement();
  }, [publishMovement]);

  const reset = useCallback(() => {
    const presses = [...active.current.values()];
    active.current.clear();
    for (const { target, pointerId } of presses) {
      if (pointerId !== undefined && target.hasPointerCapture(pointerId)) {
        target.releasePointerCapture(pointerId);
      }
    }
    if (presses.length > 0) publish.current({ x: 0, y: 0 });
  }, []);

  useLayoutEffect(() => {
    if (disabled) reset();
    return reset;
  }, [disabled, reset]);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) reset();
    }
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reset]);

  return (
    <div className={styles.pad} role="group" aria-label="Walk controls">
      {directions.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          className={`${styles.direction} ${styles[id]}`}
          disabled={disabled}
          onPointerDown={(event) => {
            if (disabled || event.button !== 0) return;
            event.preventDefault();
            event.stopPropagation();
            const target = event.currentTarget;
            target.setPointerCapture(event.pointerId);
            active.current.set(`pointer:${event.pointerId}`, { direction: id, target, pointerId: event.pointerId });
            publishMovement();
          }}
          onPointerUp={(event) => stop(`pointer:${event.pointerId}`)}
          onPointerCancel={(event) => stop(`pointer:${event.pointerId}`)}
          onLostPointerCapture={(event) => {
            if (event.target === event.currentTarget) stop(`pointer:${event.pointerId}`);
          }}
          onKeyDown={(event) => {
            if (disabled || !activationKeys.includes(event.key)) return;
            event.preventDefault();
            if (event.repeat) return;
            active.current.set(`key:${id}:${event.key}`, { direction: id, target: event.currentTarget });
            publishMovement();
          }}
          onKeyUp={(event) => {
            if (!activationKeys.includes(event.key)) return;
            event.preventDefault();
            stop(`key:${id}:${event.key}`);
          }}
          onBlur={() => {
            for (const key of activationKeys) stop(`key:${id}:${key}`);
          }}
          onContextMenu={(event) => event.preventDefault()}
        >
          <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
