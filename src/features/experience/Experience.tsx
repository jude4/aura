"use client";

import { ArrowLeft, CircleHelp, Compass, Footprints, Mountain, Mouse, RotateCcw, Settings2, Waypoints } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { assetUrl } from "@/lib/assets";
import { type NavigationMode, useExperience, walkSpeeds } from "./store";
import type { WeatherCondition, TimeOfDay } from "./store";
import { GraphicsPanel } from "./navigation/GraphicsPanel";
import { CustomizationPanel } from "./navigation/CustomizationPanel";
import { NavigationHelp } from "./navigation/NavigationHelp";
import { RoomPanel, type RoomPanelId } from "./navigation/RoomPanel";
import { TouchMovement } from "./navigation/TouchMovement";
import { type ViewpointId, viewpoints } from "./scene/navigation/viewpoints";
import type { GraphicsQuality, RenderSample } from "./scene/graphics";

const ExperienceCanvas = dynamic(() => import("./scene/ExperienceCanvas"), {
  ssr: false,
});

const touchQuery = "(pointer: coarse)";
const stillMovement = { x: 0, y: 0 };

function subscribeToTouch(change: () => void) {
  const media = window.matchMedia(touchQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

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
  const mode = useExperience((state) => state.mode);
  const setMode = useExperience((state) => state.setMode);
  const viewpoint = useExperience((state) => state.viewpoint);
  const viewpointRevision = useExperience((state) => state.viewpointRevision);
  const selectViewpoint = useExperience((state) => state.selectViewpoint);
  const walkSpeed = useExperience((state) => state.walkSpeed);
  const resetToken = useExperience((state) => state.resetToken);
  const resetCamera = useExperience((state) => state.resetCamera);
  const [touchMove, setTouchMove] = useState(stillMovement);
  const [mouseLocked, setMouseLocked] = useState(false);
  const [lockFailed, setLockFailed] = useState(false);
  const [panel, setPanel] = useState<RoomPanelId | null>(null);
  const panelIntent = useRef<RoomPanelId | null>(null);
  const [quality, setQuality] = useState<GraphicsQuality>("balanced");
  const [sample, setSample] = useState<RenderSample | null>(null);
  const [sceneStatus, setSceneStatus] = useState<"loading" | "ready" | "failed">("loading");
  const sceneHeading = useRef<HTMLHeadingElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const isTouch = useSyncExternalStore(subscribeToTouch, () => window.matchMedia(touchQuery).matches, () => false);
  const ready = sceneStatus === "ready";

  const getCanvas = useCallback(() => canvasHost.current?.querySelector("canvas"), []);
  const releaseMouse = useCallback(() => {
    const canvas = getCanvas();
    if (canvas && document.pointerLockElement === canvas) document.exitPointerLock();
  }, [getCanvas]);

  const openPanel = useCallback((nextPanel: RoomPanelId) => {
    panelIntent.current = nextPanel;
    releaseMouse();
    setTouchMove(stillMovement);
    setSample(null);
    setPanel(nextPanel);
  }, [releaseMouse]);

  const markSceneReady = useCallback(() => setSceneStatus("ready"), []);
  const markSceneFailed = useCallback(() => {
    releaseMouse();
    setSceneStatus("failed");
  }, [releaseMouse]);

  useEffect(() => {
    sceneHeading.current?.focus({ preventScroll: true });

    function lockChanged() {
      const canvas = getCanvas();
      const ownsLock = canvas != null && document.pointerLockElement === canvas;
      if (ownsLock && (panelIntent.current || useExperience.getState().mode !== "walk")) {
        document.exitPointerLock();
        return;
      }
      setMouseLocked(ownsLock);
    }

    function handleKey(event: KeyboardEvent) {
      const canvas = getCanvas();
      if (!canvas || document.pointerLockElement !== canvas) return;
      if (event.key === "Escape") releaseMouse();
      if (event.code === "KeyH") {
        event.preventDefault();
        openPanel("help");
      }
    }

    document.addEventListener("pointerlockchange", lockChanged);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerlockchange", lockChanged);
      window.removeEventListener("keydown", handleKey);
      releaseMouse();
    };
  }, [getCanvas, openPanel, releaseMouse]);

  function focusScene() {
    requestAnimationFrame(() => {
      if (!panelIntent.current) getCanvas()?.focus({ preventScroll: true });
    });
  }

  function changeMode(nextMode: NavigationMode) {
    releaseMouse();
    setTouchMove(stillMovement);
    setLockFailed(false);
    setMode(nextMode);
    focusScene();
  }

  function toggleMouse() {
    if (mouseLocked) {
      releaseMouse();
      return;
    }
    const canvas = getCanvas();
    canvas?.focus({ preventScroll: true });
    setLockFailed(false);
    if (!canvas?.requestPointerLock) {
      setLockFailed(true);
      return;
    }
    try {
      void Promise.resolve(canvas.requestPointerLock()).catch(() => setLockFailed(true));
    } catch {
      setLockFailed(true);
    }
  }

  function closePanel() {
    panelIntent.current = null;
    setPanel(null);
  }

  function jumpToView(nextView: ViewpointId) {
    selectViewpoint(nextView);
    closePanel();
    focusScene();
  }

  return (
    <main className="experience residence">
      <header className="residence-header flex items-center justify-between">
        <Link href="/" className="scene-button inline-flex items-center" onClick={releaseMouse}>
          <ArrowLeft aria-hidden="true" size={16} /> <span>Back to entry</span>
        </Link>
        <div className="room-tools">
          {ready && (
            <>
              <button className="scene-button icon-button" type="button" aria-label="Navigation help" title="Navigation help" onClick={() => openPanel("help")}>
                <CircleHelp aria-hidden="true" size={18} />
              </button>
              <button className="scene-button icon-button" type="button" aria-label="Graphics" title="Graphics" onClick={() => openPanel("graphics")}>
                <Settings2 aria-hidden="true" size={18} />
              </button>
              <button className="scene-button icon-button" type="button" aria-label="Customization" title="Customization" onClick={() => openPanel("customization")}>
                <Waypoints aria-hidden="true" size={18} />
              </button>
            </>
          )}
          <div className="brand flex items-center" aria-label="Aura">
            <Mountain aria-hidden="true" size={25} strokeWidth={1.25} />
            <span>AURA</span>
          </div>
        </div>
      </header>

      {ready && mode === "walk" && isTouch && (
        <div className="walk-touch">
          <TouchMovement disabled={panel !== null} onMove={setTouchMove} />
        </div>
      )}

      <footer className="residence-footer flex items-end justify-between">
        <div className="room-description">
          <h1 ref={sceneHeading} tabIndex={-1}>The Living Room</h1>
          {ready && (
            <p role="status">
              {mode === "guided" && "Choose a viewpoint or drag to look"}
              {mode === "walk" && isTouch && "Hold a direction to walk · Drag to look"}
              {mode === "walk" && !isTouch && (
                mouseLocked ? "WASD or arrows to move · Esc to release"
                  : lockFailed ? "Mouse lock is unavailable · Drag to look"
                  : "WASD or arrows to move · Drag to look"
              )}
            </p>
          )}
        </div>
        {ready && (
          <div className="scene-actions flex items-center">
            <div className="navigation-modes" role="group" aria-label="Navigation mode">
              <button type="button" className="scene-button" aria-pressed={mode === "guided"} onClick={() => changeMode("guided")}>
                <Compass aria-hidden="true" size={16} /> Guided
              </button>
              <button type="button" className="scene-button" aria-pressed={mode === "walk"} onClick={() => changeMode("walk")}>
                <Footprints aria-hidden="true" size={16} /> Walk
              </button>
            </div>
            {mode === "guided" && (
              <button className="scene-button inline-flex items-center" type="button" onClick={() => openPanel("views")}>
                <Waypoints aria-hidden="true" size={16} /> Views
              </button>
            )}
            {mode === "walk" && !isTouch && (
              <button className="scene-button inline-flex items-center" type="button" onClick={toggleMouse}>
                <Mouse aria-hidden="true" size={16} /> {mouseLocked ? "Release mouse" : "Lock mouse"}
              </button>
            )}
            <button className="scene-button icon-button" type="button" onClick={resetCamera} aria-label="Reset camera view" title="Reset view">
              <RotateCcw aria-hidden="true" size={17} />
            </button>
          </div>
          <div className="secondary-controls">
            <GraphicsPanel
              quality={quality}
              onQualityChange={(next) => {
                setSample(null);
                setQuality(next);
              }}
              sample={sample}
            />
            <div className="controls-group">
              <button className="scene-button icon-button" type="button" aria-label="Weather" title="Weather" onClick={() => openPanel("weather")}>
                <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx={12} cy={12} r={5} />
                  <line x1={12} y1={8} x2={12} y2={12} />
                  <line x1={8} y1={12} x2={12} y2={16} />
                </svg>
                </button>
                <button className="scene-button icon-button" type="button" aria-label="Time" title="Time" onClick={() => openPanel("time")}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="5" height="11"></rect><circle cx="8" cy="12" r="1"></circle><circle cx={21} cy="12" r="1"></circle>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </footer>

      <div className="scene-stage">
        {!ready && (
          <Image
            src={assetUrl("images/living-room-preview.webp")}
            alt={sceneStatus === "failed" ? "Rendered view of AURA’s living room with panoramic alpine glazing, modular seating, and a stone fireplace" : ""}
            className="scene-preview"
            fill
            unoptimized
            sizes="100vw"
          />
        )}
        <div className="scene-canvas" ref={canvasHost} aria-hidden={!ready}>
          <SceneBoundary onFailure={markSceneFailed}>
            <ExperienceCanvas
              resetToken={resetToken}
              quality={quality}
              mode={mode}
              paused={panel !== null}
              viewpoint={viewpoint}
              viewpointRevision={viewpointRevision}
              onViewpointChange={selectViewpoint}
              speed={walkSpeeds[walkSpeed].metersPerSecond}
              touchMove={touchMove}
              onSample={panel === "graphics" ? setSample : undefined}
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

      <RoomPanel panel={panel} onClose={closePanel}>
        {panel === "help" && <NavigationHelp />}
        {panel === "views" && (
          <ul className="room-views">
            {viewpoints.map((view) => (
              <li key={view.id}>
                <button className="scene-button" type="button" onClick={() => jumpToView(view.id)} aria-current={viewpoint === view.id}>
                  {view.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        {panel === "graphics" && (
          <GraphicsPanel
            quality={quality}
            onQualityChange={(next) => {
              setSample(null);
              setQuality(next);
            }}
            sample={sample}
          />
        )}
        {panel === "customization" && <CustomizationPanel />}
      </RoomPanel>
    </main>
  );
}
