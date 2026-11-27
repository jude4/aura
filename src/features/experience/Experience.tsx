"use client";

import { ArrowLeft, Mountain, Mouse, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { useExperience } from "./store";
import { GraphicsPanel } from "./GraphicsPanel";
import type { GraphicsQuality, RenderSample } from "./scene/graphics";

const ExperienceCanvas = dynamic(() => import("./scene/ExperienceCanvas"), {
  ssr: false,
});

class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Experience() {
  const resetToken = useExperience((state) => state.resetToken);
  const resetCamera = useExperience((state) => state.resetCamera);
  const [quality, setQuality] = useState<GraphicsQuality>("balanced");
  const [graphicsOpen, setGraphicsOpen] = useState(false);
  const [sample, setSample] = useState<RenderSample | null>(null);
  const [sceneStatus, setSceneStatus] = useState<"loading" | "ready" | "failed">("loading");
  const markSceneReady = useCallback(() => setSceneStatus("ready"), []);
  const markSceneFailed = useCallback(() => setSceneStatus("failed"), []);
  const sceneHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    sceneHeading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="experience residence">
      <header className="residence-header flex items-center justify-between">
        <Link href="/" className="scene-button inline-flex items-center">
          <ArrowLeft aria-hidden="true" size={16} /> <span>Back to entry</span>
        </Link>
        <div className="brand flex items-center" aria-label="Aura">
          <Mountain aria-hidden="true" size={25} strokeWidth={1.25} />
          <span>AURA</span>
        </div>
      </header>

      <footer className="residence-footer flex items-end justify-between">
        <div className="room-description">
          <h1 ref={sceneHeading} tabIndex={-1}>The Living Room</h1>
          {sceneStatus === "ready" && (
            <>
              <p className="pointer-hint"><Mouse aria-hidden="true" size={14} /> Drag to orbit <span aria-hidden="true">·</span> Scroll or pinch to zoom</p>
              <p className="keyboard-hint">Arrow keys to orbit <span aria-hidden="true">·</span> + / − to zoom</p>
            </>
          )}
        </div>
        {sceneStatus === "ready" && (
          <div className="scene-actions flex items-center">
            <button
              className="scene-button inline-flex items-center"
              type="button"
              onClick={resetCamera}
              aria-label="Reset camera view"
            >
              <RotateCcw aria-hidden="true" size={16} /> <span>Reset view</span>
            </button>
            <GraphicsPanel
              quality={quality}
              onQualityChange={(nextQuality) => {
                setSample(null);
                setQuality(nextQuality);
              }}
              onOpenChange={(open) => {
                setGraphicsOpen(open);
                if (!open) setSample(null);
              }}
              sample={sample}
            />
          </div>
        )}
      </footer>

      <div className="scene-stage">
        {sceneStatus !== "ready" && (
          <Image
            src={assetUrl("images/living-room-preview.webp")}
            alt={sceneStatus === "failed" ? "Rendered view of AURA’s living room with panoramic alpine glazing, modular seating, and a stone fireplace" : ""}
            className="scene-preview"
            fill
            unoptimized
            sizes="100vw"
          />
        )}
        <div className="scene-canvas" aria-hidden={sceneStatus !== "ready"}>
          <SceneBoundary onFailure={markSceneFailed}>
            <ExperienceCanvas
              resetToken={resetToken}
              quality={quality}
              onSample={graphicsOpen ? setSample : undefined}
              onReady={markSceneReady}
            />
          </SceneBoundary>
        </div>
        {sceneStatus === "loading" && (
          <p className="scene-message" role="status">Preparing the residence…</p>
        )}
        {sceneStatus === "failed" && (
          <p className="scene-message" role="alert">Interactive 3D couldn’t load. You’re viewing a still of the living room. Enable WebGL 2 and reload to try again.</p>
        )}
      </div>
    </main>
  );
}
