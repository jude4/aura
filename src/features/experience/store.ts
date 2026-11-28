import { create } from "zustand";
import type { ViewpointId } from "./scene/navigation/viewpoints";

export type NavigationMode = "guided" | "walk";

export const walkSpeeds = {
  relaxed: { label: "Relaxed", metersPerSecond: 0.95 },
  standard: { label: "Standard", metersPerSecond: 1.5 },
  brisk: { label: "Brisk", metersPerSecond: 2.15 },
} as const;

export type WalkSpeed = keyof typeof walkSpeeds;

type ExperienceState = {
  mode: NavigationMode;
  setMode: (mode: NavigationMode) => void;
  viewpoint: ViewpointId;
  viewpointRevision: number;
  selectViewpoint: (viewpoint: ViewpointId) => void;
  walkSpeed: WalkSpeed;
  setWalkSpeed: (speed: WalkSpeed) => void;
  resetToken: number;
  resetCamera: () => void;
};

export const useExperience = create<ExperienceState>((set) => ({
  mode: "guided",
  setMode: (mode) => set({ mode }),
  viewpoint: "overview",
  viewpointRevision: 0,
  selectViewpoint: (viewpoint) => set(({ viewpointRevision }) => ({
    viewpoint,
    viewpointRevision: viewpointRevision + 1,
  })),
  walkSpeed: "standard",
  setWalkSpeed: (walkSpeed) => set({ walkSpeed }),
  resetToken: 0,
  resetCamera: () => set(({ mode, resetToken, viewpointRevision }) => ({
    resetToken: resetToken + 1,
    ...(mode === "guided" && { viewpoint: "overview", viewpointRevision: viewpointRevision + 1 }),
  })),
}));
