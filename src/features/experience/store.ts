import { create } from "zustand";
import type { ViewpointId } from "./scene/navigation/viewpoints";
import { presets } from "./presets";

export type NavigationMode = "guided" | "walk";

export const walkSpeeds = {
  relaxed: { label: "Relaxed", metersPerSecond: 0.95 },
  standard: { label: "Standard", metersPerSecond: 1.5 },
  brisk: { label: "Brisk", metersPerSecond: 2.15 },
} as const;

export type WalkSpeed = keyof typeof walkSpeeds;

export type WeatherCondition = "clear" | "cloudy" | "rainy";
export type TimeOfDay = "dawn" | "day" | "dusk" | "night";

export type DesignPreset = "contemporary" | "scandinavian" | "japandi" | "industrial" | "minimalist" | "luxury";

export type FurnitureItem = {
  id: string;
  model: string;
  position: [number, number, number];
  rotation: number;
};

export type ExperienceState = {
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
  // Customization
  preset: DesignPreset;
  applyPreset: (preset: DesignPreset) => void;
  furniture: FurnitureItem[];
  setFurniture: (furniture: FurnitureItem[]) => void;
  updateFurniture: (id: string, updates: Partial<Omit<FurnitureItem, "id">>) => void;
  selectedFurnitureId: string | null;
  setSelectedFurnitureId: (id: string | null) => void;
  wallColor: string;
  setWallColor: (color: string) => void;
  floorColor: string;
  setFloorColor: (color: string) => void;
  sofaColor: string;
  setSofaColor: (color: string) => void;
  chairColor: string;
  setChairColor: (color: string) => void;
  curtainColor: string;
  setCurtainColor: (color: string) => void;
  resetCustomization: () => void;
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
  // Customization
  preset: "contemporary",
  applyPreset: (preset) => {
    const config = presets[preset];
    set({
      preset,
      wallColor: config.wallColor,
      floorColor: config.floorColor,
      sofaColor: config.sofaColor,
      chairColor: config.chairColor,
      curtainColor: config.curtainColor,
      furniture: config.furniture,
    });
  },
  furniture: presets.contemporary.furniture,
  setFurniture: (furniture) => set({ furniture }),
  updateFurniture: (id, updates) => set((state) => ({
    furniture: state.furniture.map((item) => item.id === id ? { ...item, ...updates } : item),
  })),
  selectedFurnitureId: null,
  setSelectedFurnitureId: (id) => set({ selectedFurnitureId: id }),
  wallColor: presets.contemporary.wallColor,
  setWallColor: (color) => set({ wallColor: color }),
  floorColor: presets.contemporary.floorColor,
  setFloorColor: (color) => set({ floorColor: color }),
  sofaColor: presets.contemporary.sofaColor,
  setSofaColor: (color) => set({ sofaColor: color }),
  chairColor: presets.contemporary.chairColor,
  setChairColor: (color) => set({ chairColor: color }),
  curtainColor: presets.contemporary.curtainColor,
  setCurtainColor: (color) => set({ curtainColor: color }),
  resetCustomization: () => {
    const config = presets.contemporary;
    set({
      preset: "contemporary",
      wallColor: config.wallColor,
      floorColor: config.floorColor,
      sofaColor: config.sofaColor,
      chairColor: config.chairColor,
      curtainColor: config.curtainColor,
      furniture: config.furniture,
      selectedFurnitureId: null,
    });
  },
}));
