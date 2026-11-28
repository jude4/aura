import { type WeatherCondition, type TimeOfDay, useExperience } from "@/features/experience/store";
import { type GraphicsQuality, type RenderSample } from "../scene/graphics";

export function GraphicsPanel({
  quality,
  onQualityChange,
  sample,
}: {
  quality: GraphicsQuality;
  onQualityChange: (next: GraphicsQuality) => void;
  sample: RenderSample | null;
}) {
  const setWeather = useExperience((state) => state.setWeather);
  const setTimeOfDay = useExperience((state) => state.setTimeOfDay);

  return (
    <div className="graphics-panel">
      <section>
        <h3>Quality</h3>
        <label className="graphics-field">
          <span>Graphics quality</span>
          <select value={quality} onChange={(event) => onQualityChange(event.currentTarget.value as GraphicsQuality)}>
            {Object.entries({ balanced: "balanced", high: "high" } as Record<GraphicsQuality, string>).map(
              ([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ),
            )}
          </select>
        </label>
      </section>

      <section>
        <h3>Weather</h3>
        <label className="graphics-field">
          <span>Weather condition</span>
          <select value={useExperience((state) => state.weather)} onChange={(event) => setWeather(event.currentTarget.value as WeatherCondition)}>
            <option value="clear">Clear</option>
            <option value="cloudy">Cloudy</option>
            <option value="rainy">Rainy</option>
            <option value="snowy">Snowy</option>
            <option value="foggy">Foggy</option>
            <option value="thunderstorm">Thunderstorm</option>
          </select>
        </label>
      </section>

      <section>
        <h3>Time of day</h3>
        <label className="graphics-field">
          <span>Time of day</span>
          <select value={useExperience((state) => state.timeOfDay)} onChange={(event) => setTimeOfDay(event.currentTarget.value as TimeOfDay)}>
            <option value="dawn">Dawn</option>
            <option value="day">Day</option>
            <option value="dusk">Dusk</option>
            <option value="night">Night</option>
          </select>
        </label>
      </section>

      {sample && (
        <div className="graphics-sample">
          <h4>Render sample</h4>
          <p>Frame rate: {sample.frameRate?.toLocaleString() || "—"} FPS</p>
          <p>Triangle count: {sample.triangles.toLocaleString()}</p>
          <p>Draw calls: {sample.calls.toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}