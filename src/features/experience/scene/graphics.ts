export const graphicsProfiles = {
  balanced: { maximumDpr: 1.35, sunShadowSize: 1024, sunShadowRadius: 2.5 },
  high: { maximumDpr: 1.85, sunShadowSize: 2048, sunShadowRadius: 4.5 },
} as const;

export type GraphicsQuality = keyof typeof graphicsProfiles;

export type RenderSample = {
  frameRate: number | null;
  calls: number;
  triangles: number;
  width: number;
  height: number;
};
