"use client";

import gsap from "gsap";
import {
  ArrowLeft, ArrowRight, LocateFixed, MapPin, Mountain, Mouse, RotateCcw,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { useExperience } from "./store";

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
  const view = useExperience((state) => state.view);
  const resetToken = useExperience((state) => state.resetToken);
  const enter = useExperience((state) => state.enter);
  const leave = useExperience((state) => state.leave);
  const resetCamera = useExperience((state) => state.resetCamera);
  const [sceneStatus, setSceneStatus] = useState<"loading" | "ready" | "failed">("loading");
  const markSceneReady = useCallback(() => setSceneStatus("ready"), []);
  const markSceneFailed = useCallback(() => setSceneStatus("failed"), []);
  const intro = useRef<HTMLDivElement>(null);
  const enterButton = useRef<HTMLButtonElement>(null);
  const sceneHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = intro.current;
    if (!element) return;

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(element, { y: 14, opacity: 0, duration: 0.75, ease: "power2.out" });
    });
    return () => motion.revert();
  }, [view]);

  return view === "entry" ? (
    <main className="experience entry">
      <Image
        src={assetUrl("images/alpine-residence.webp")}
        className="entry-image"
        alt=""
        fill
        preload
        unoptimized
        sizes="100vw"
      />
      <div className="entry-shade" aria-hidden="true" />
      <div className="entry-layout">
        <header className="entry-header flex items-center justify-between">
          <div className="brand flex items-center" aria-label="Aura">
            <Mountain aria-hidden="true" size={25} strokeWidth={1.25} />
            <span>AURA</span>
          </div>
          <div className="location flex items-center">
            <MapPin aria-hidden="true" size={14} strokeWidth={1.5} />
            <span>Swiss Alps</span>
          </div>
        </header>

        <div className="entry-content" ref={intro}>
          <p className="eyebrow">An immersive architectural experience</p>
          <h1 className="entry-title">AURA</h1>
          <p className="entry-subtitle">The Alpine Residence</p>
          <p className="entry-description">Step inside a mountain retreat shaped by stone, timber, and the surrounding landscape.</p>
          <button
            className="enter-button inline-flex items-center justify-between"
            type="button"
            ref={enterButton}
            onClick={() => {
              setSceneStatus("loading");
              enter();
              requestAnimationFrame(() => sceneHeading.current?.focus());
            }}
          >
            Enter residence <ArrowRight aria-hidden="true" size={17} strokeWidth={1.6} />
          </button>
        </div>

        <footer className="entry-footer flex justify-end">
          <p className="image-caption flex items-center">
            <LocateFixed aria-hidden="true" size={15} strokeWidth={1.3} />
            Exterior concept
          </p>
        </footer>
      </div>
    </main>
  ) : (
    <main className="experience residence">
      <header className="residence-header flex items-center justify-between">
        <button
          type="button"
          className="scene-button inline-flex items-center"
          onClick={() => {
            leave();
            requestAnimationFrame(() => enterButton.current?.focus());
          }}
        >
          <ArrowLeft aria-hidden="true" size={16} /> <span>Back to entry</span>
        </button>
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
          <button
            className="scene-button inline-flex items-center"
            type="button"
            onClick={resetCamera}
            aria-label="Reset camera view"
          >
            <RotateCcw aria-hidden="true" size={16} /> <span>Reset view</span>
          </button>
        )}
      </footer>

      <div className="scene-stage">
        <SceneBoundary onFailure={markSceneFailed}>
          <ExperienceCanvas resetToken={resetToken} onReady={markSceneReady} />
        </SceneBoundary>
        {sceneStatus === "loading" && (
          <p className="scene-message" role="status">Preparing the residence…</p>
        )}
        {sceneStatus === "failed" && (
          <p className="scene-message" role="alert">The 3D room couldn’t load. Check that WebGL is enabled, then reopen the residence.</p>
        )}
      </div>
    </main>
  );
}
