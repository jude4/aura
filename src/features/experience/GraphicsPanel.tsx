import type { GraphicsQuality, RenderSample } from "./scene/graphics";

type GraphicsPanelProps = {
  quality: GraphicsQuality;
  onQualityChange: (quality: GraphicsQuality) => void;
  sample: RenderSample | null;
};

export function GraphicsPanel({ quality, onQualityChange, sample }: GraphicsPanelProps) {
  return (
    <div className="graphics-controls">
      <label className="graphics-field">
        <span>Graphics quality</span>
        <select
          value={quality}
          onChange={(event) => onQualityChange(event.currentTarget.value === "high" ? "high" : "balanced")}
        >
          <option value="balanced">Balanced</option>
          <option value="high">High</option>
        </select>
      </label>
      <dl className="graphics-stats" aria-label="Render diagnostics">
        <div><dt>Sampled FPS</dt><dd>{sample?.frameRate ?? "—"}</dd></div>
        <div><dt>Render size</dt><dd>{sample ? `${sample.width} × ${sample.height}` : "—"}</dd></div>
        <div><dt>Draw calls</dt><dd>{sample?.calls.toLocaleString() ?? "—"}</dd></div>
        <div><dt>Triangles</dt><dd>{sample?.triangles.toLocaleString() ?? "—"}</dd></div>
      </dl>
      <p>Frame rate is sampled when you open this panel or change quality.</p>
    </div>
  );
}
