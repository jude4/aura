type Position = readonly [number, number, number];

type Viewpoint = {
  id: string;
  label: string;
  position: Position;
  target: Position;
  hotspot: Position;
};

export const viewpoints = [
  {
    id: "overview",
    label: "Overview",
    position: [3.25, 2.1, 4.7],
    target: [0.05, 2.16, -1.5],
    hotspot: [3.25, 0.06, 3.95],
  },
  {
    id: "lounge",
    label: "Lounge",
    position: [-1.15, 1.68, 3.03],
    target: [0.3, 1.67, -2.62],
    hotspot: [-0.35, 0.48, 1.1],
  },
  {
    id: "alpine-window",
    label: "Alpine window",
    position: [-4.64, 1.68, -0.18],
    target: [-9.7, 2.12, -8.25],
    hotspot: [-3.94, 0.63, -0.7],
  },
  {
    id: "hearth",
    label: "Hearth and library",
    position: [3.34, 1.68, -0.85],
    target: [2.85, 1.98, -4.05],
    hotspot: [3.6, 0.55, -1.65],
  },
] as const satisfies readonly Viewpoint[];

export type ViewpointId = typeof viewpoints[number]["id"];
