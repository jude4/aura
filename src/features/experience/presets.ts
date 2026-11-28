import type { DesignPreset, FurnitureItem } from "./store";

export type PresetConfig = {
  label: string;
  description: string;
  wallColor: string;
  floorColor: string;
  sofaColor: string;
  chairColor: string;
  curtainColor: string;
  furniture: FurnitureItem[];
};

export const presets: Record<DesignPreset, PresetConfig> = {
  contemporary: {
    label: "Contemporary",
    description: "Sleek lines, neutral tones, and subtle metallic accents.",
    wallColor: "#d2c4ae",
    floorColor: "#f5ede1",
    sofaColor: "#e0d5c1",
    chairColor: "#4a4e51",
    curtainColor: "#ffffff",
    furniture: [
      { id: "sectional", model: "alpine-sectional", position: [-0.05, 0.027, -2.14], rotation: 0 },
      { id: "chair1", model: "alpine-lounge-chair", position: [-2.8, 0.006, 0.91], rotation: 1.87 },
      { id: "chair2", model: "alpine-lounge-chair", position: [-1.75, 0.006, 1.68], rotation: 2.45 },
      { id: "table", model: "alpine-coffee-table", position: [0.08, 0.032, -0.14], rotation: -0.08 },
      { id: "plant1", model: "alpine-plant", position: [-4.43, 0, -2.14], rotation: 0.4 },
      { id: "plant2", model: "alpine-plant", position: [3.65, 0, -3.5], rotation: 2.4 },
    ],
  },
  scandinavian: {
    label: "Scandinavian",
    description: "Light woods, airy fabrics, functional minimalism, and warm textures.",
    wallColor: "#e5dec9",
    floorColor: "#faf6ee",
    sofaColor: "#f0e6d2",
    chairColor: "#8c968c",
    curtainColor: "#f0ede6",
    furniture: [
      { id: "sectional", model: "alpine-sectional", position: [-0.05, 0.027, -2.14], rotation: 0 },
      { id: "chair1", model: "alpine-lounge-chair", position: [-2.8, 0.006, 0.91], rotation: 1.87 },
      { id: "chair2", model: "alpine-lounge-chair", position: [-1.75, 0.006, 1.68], rotation: 2.45 },
      { id: "table", model: "alpine-coffee-table", position: [0.08, 0.032, -0.14], rotation: -0.08 },
      { id: "plant1", model: "alpine-plant", position: [-4.43, 0, -2.14], rotation: 0.4 },
      { id: "plant2", model: "alpine-plant", position: [3.65, 0, -3.5], rotation: 2.4 },
    ],
  },
  japandi: {
    label: "Japandi",
    description: "Hybrid of Japanese rustic minimalism and Scandinavian functionality.",
    wallColor: "#bfae9b",
    floorColor: "#d9cdb8",
    sofaColor: "#8c7d6b",
    chairColor: "#332d27",
    curtainColor: "#d9cca8",
    furniture: [
      { id: "sectional", model: "alpine-sectional", position: [-0.05, 0.027, -2.14], rotation: 0 },
      { id: "chair1", model: "alpine-lounge-chair", position: [-2.8, 0.006, 0.91], rotation: 1.87 },
      { id: "chair2", model: "alpine-lounge-chair", position: [-1.75, 0.006, 1.68], rotation: 2.45 },
      { id: "table", model: "alpine-coffee-table", position: [0.08, 0.032, -0.14], rotation: -0.08 },
      { id: "plant1", model: "alpine-plant", position: [-4.43, 0, -2.14], rotation: 0.4 },
      { id: "plant2", model: "alpine-plant", position: [3.65, 0, -3.5], rotation: 2.4 },
    ],
  },
  industrial: {
    label: "Industrial",
    description: "Exposed architectural elements, dark metals, raw concrete, and leather.",
    wallColor: "#5c564d",
    floorColor: "#8a8175",
    sofaColor: "#3a352e",
    chairColor: "#1f1c18",
    curtainColor: "#403a34",
    furniture: [
      { id: "sectional", model: "alpine-sectional", position: [-0.05, 0.027, -2.14], rotation: 0 },
      { id: "chair1", model: "alpine-lounge-chair", position: [-2.8, 0.006, 0.91], rotation: 1.87 },
      { id: "chair2", model: "alpine-lounge-chair", position: [-1.75, 0.006, 1.68], rotation: 2.45 },
      { id: "table", model: "alpine-coffee-table", position: [0.08, 0.032, -0.14], rotation: -0.08 },
      { id: "plant1", model: "alpine-plant", position: [-4.43, 0, -2.14], rotation: 0.4 },
      { id: "plant2", model: "alpine-plant", position: [3.65, 0, -3.5], rotation: 2.4 },
    ],
  },
  minimalist: {
    label: "Minimalist",
    description: "Monochromatic palette, essential furniture, clean spaces, and pure lighting.",
    wallColor: "#f0ece1",
    floorColor: "#f7f5ee",
    sofaColor: "#e6e2d3",
    chairColor: "#b3ad9e",
    curtainColor: "#faf8f2",
    furniture: [
      { id: "sectional", model: "alpine-sectional", position: [-0.05, 0.027, -2.14], rotation: 0 },
      { id: "chair1", model: "alpine-lounge-chair", position: [-2.8, 0.006, 0.91], rotation: 1.87 },
      { id: "chair2", model: "alpine-lounge-chair", position: [-1.75, 0.006, 1.68], rotation: 2.45 },
      { id: "table", model: "alpine-coffee-table", position: [0.08, 0.032, -0.14], rotation: -0.08 },
      { id: "plant1", model: "alpine-plant", position: [-4.43, 0, -2.14], rotation: 0.4 },
      { id: "plant2", model: "alpine-plant", position: [3.65, 0, -3.5], rotation: 2.4 },
    ],
  },
  luxury: {
    label: "Luxury Modern",
    description: "Rich brass details, deep contrasting tones, polished marble, and lush plush fabrics.",
    wallColor: "#2b2825",
    floorColor: "#1c1a18",
    sofaColor: "#191817",
    chairColor: "#8c6f4e",
    curtainColor: "#26221f",
    furniture: [
      { id: "sectional", model: "alpine-sectional", position: [-0.05, 0.027, -2.14], rotation: 0 },
      { id: "chair1", model: "alpine-lounge-chair", position: [-2.8, 0.006, 0.91], rotation: 1.87 },
      { id: "chair2", model: "alpine-lounge-chair", position: [-1.75, 0.006, 1.68], rotation: 2.45 },
      { id: "table", model: "alpine-coffee-table", position: [0.08, 0.032, -0.14], rotation: -0.08 },
      { id: "plant1", model: "alpine-plant", position: [-4.43, 0, -2.14], rotation: 0.4 },
      { id: "plant2", model: "alpine-plant", position: [3.65, 0, -3.5], rotation: 2.4 },
    ],
  },
};