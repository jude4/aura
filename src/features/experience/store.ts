import { create } from "zustand";
import type { ViewpointId } from "./scene/navigation/viewpoints";

export type NavigationMode = "guided" | "walk";

export const walkSpeeds = {
  relaxed: { label: "Relaxed", metersPerSecond: 0.95 },
  standard: { label: "Standard", metersPerSecond: 1.5 },
  brisk: { label: "Brisk", metersPerSecond: 2.15 },
} as const;

export type WalkSpeed = keyof typeof walkSpeeds;

export type WeatherCondition = "clear" | "cloudy" | "rainy";
export type TimeOfDay = "dawn" | "day" | "dusk" | "night";

export const weatherConditions = {
  clear: { label: "Clear", sunColor: "#fff3df", skyColorStart: "#eff5fb", skyColorEnd: "#b5a795" },
  cloudy: { label: "Cloudy", sunColor: "#e0e7ef", skyColorStart: "#c8d6e5", skyColorEnd: "#8992a5" },
  rainy: { label: "Rainy", sunColor: "#b0c4de", skyColorStart: "#a3c1e7", skyColorEnd: "#7fb3e6" },
} as const;

export const timeOfDayCycles = {
  dawn: { label: "Dawn", sunPosition: [-9.5, 6.5, -8.5], sunColor: "#ff8c42", exposure: 0.9 },
  day: { label: "Day", sunPosition: [-8.5, 5.7, -7.2], sunColor: "#fff3df", exposure: 1.025 },
  dusk: { label: "Dusk", sunPosition: [-7.5, 4.5, -6.5], sunColor: "#ff6b6b", exposure: 1.1 },
  night: { label: "Night", sunPosition: [-6.5, 3.0, -5.5], sunColor: "#4a90e2", exposure: 1.35 },
} as const;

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
  weather: WeatherCondition;
  setWeather: (condition: WeatherCondition) => void;
  timeOfDay: TimeOfDay;
  setTimeOfDay: (period: TimeOfDay) => void;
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
  weather: "clear",
  setWeather: (condition) => set({ weather: condition }),
  timeOfDay: "day",
  setTimeOfDay: (period) => set({ timeOfDay: period }),
}));
