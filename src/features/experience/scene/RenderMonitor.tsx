import { addAfterEffect, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { RenderSample } from "./graphics";

export function RenderMonitor({ onSample }: { onSample: (sample: RenderSample) => void }) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const sampling = useRef(false);

  useFrame(() => {
    if (sampling.current) invalidate();
  });

  useEffect(() => {
    let lastFrame = -1;
    let startedAt: number | undefined;
    let frameIntervals = 0;
    sampling.current = true;
    invalidate();

    const unsubscribe = addAfterEffect((time) => {
      const { frame, calls, triangles } = gl.info.render;
      if (frame === lastFrame) return;
      lastFrame = frame;
      let frameRate: number | null = null;

      if (startedAt === undefined) {
        startedAt = time;
      } else if (sampling.current) {
        frameIntervals += 1;
        const elapsed = time - startedAt;
        if (frameIntervals < 2 || elapsed < 850) return;
        frameRate = Math.round((10000 * frameIntervals) / elapsed) / 10;
        sampling.current = false;
      } else {
        return;
      }

      onSample({
        frameRate,
        calls,
        triangles,
        width: gl.domElement.width,
        height: gl.domElement.height,
      });
    });

    return () => {
      sampling.current = false;
      unsubscribe();
    };
  }, [gl, invalidate, onSample]);

  return null;
}
