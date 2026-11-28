import { type DesignPreset, useExperience } from "../store";
import { presets } from "../presets";

const colorSwatches = [
  { label: "Oatmeal", hex: "#e0d5c1" },
  { label: "Charcoal", hex: "#3a352e" },
  { label: "Sage", hex: "#8c968c" },
  { label: "Terracotta", hex: "#a85d48" },
  { label: "Navy", hex: "#2b3e50" },
  { label: "Cream", hex: "#f0e6d2" },
  { label: "Dark Wood", hex: "#2b2825" },
  { label: "Light Birch", hex: "#f5ede1" },
];

export function CustomizationPanel() {
  const currentPreset = useExperience((state) => state.preset);
  const applyPreset = useExperience((state) => state.applyPreset);

  const wallColor = useExperience((state) => state.wallColor);
  const setWallColor = useExperience((state) => state.setWallColor);

  const floorColor = useExperience((state) => state.floorColor);
  const setFloorColor = useExperience((state) => state.setFloorColor);

  const sofaColor = useExperience((state) => state.sofaColor);
  const setSofaColor = useExperience((state) => state.setSofaColor);

  const chairColor = useExperience((state) => state.chairColor);
  const setChairColor = useExperience((state) => state.setChairColor);

  const curtainColor = useExperience((state) => state.curtainColor);
  const setCurtainColor = useExperience((state) => state.setCurtainColor);

  const resetCustomization = useExperience((state) => state.resetCustomization);

  return (
    <div className="customization-panel space-y-6 text-sm text-[#f6e6cc]">
      <section className="space-y-3">
        <h3 className="font-serif text-lg font-medium text-[#f6e6cc]">Design Presets</h3>
        <p className="text-xs text-[#d2c4ae]">Select a cohesive interior style.</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(presets).map(([key, config]) => (
            <button
              key={key}
              type="button"
              className={`flex flex-col items-start p-2.5 rounded border text-left transition-colors ${
                currentPreset === key
                  ? "border-[#e9cda2] bg-[#2d3a31]"
                  : "border-[#ffffff1a] bg-[#1a231e] hover:border-[#ffffff33]"
              }`}
              onClick={() => applyPreset(key as DesignPreset)}
            >
              <span className="font-medium text-xs text-[#f6e6cc]">{config.label}</span>
              <span className="text-[0.65rem] text-[#b5a795] line-clamp-2 mt-0.5">{config.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-serif text-lg font-medium text-[#f6e6cc]">Furniture Fabrics</h3>

        <div className="space-y-2">
          <label className="text-xs text-[#d2c4ae] block">Sofa Color</label>
          <div className="flex flex-wrap gap-2">
            {colorSwatches.map((swatch) => (
              <button
                key={`sofa-${swatch.hex}`}
                type="button"
                title={swatch.label}
                style={{ backgroundColor: swatch.hex }}
                className={`size-6 rounded-full border transition-transform ${
                  sofaColor === swatch.hex ? "scale-110 border-[#e9cda2] ring-2 ring-[#e9cda266]" : "border-[#ffffff33]"
                }`}
                onClick={() => setSofaColor(swatch.hex)}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-[#d2c4ae] block">Accent Chair Color</label>
          <div className="flex flex-wrap gap-2">
            {colorSwatches.map((swatch) => (
              <button
                key={`chair-${swatch.hex}`}
                type="button"
                title={swatch.label}
                style={{ backgroundColor: swatch.hex }}
                className={`size-6 rounded-full border transition-transform ${
                  chairColor === swatch.hex ? "scale-110 border-[#e9cda2] ring-2 ring-[#e9cda266]" : "border-[#ffffff33]"
                }`}
                onClick={() => setChairColor(swatch.hex)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-serif text-lg font-medium text-[#f6e6cc]">Materials & Finishes</h3>

        <div className="space-y-2">
          <label className="text-xs text-[#d2c4ae] block">Wall Wood Panel Tone</label>
          <div className="flex flex-wrap gap-2">
            {colorSwatches.map((swatch) => (
              <button
                key={`wall-${swatch.hex}`}
                type="button"
                title={swatch.label}
                style={{ backgroundColor: swatch.hex }}
                className={`size-6 rounded-full border transition-transform ${
                  wallColor === swatch.hex ? "scale-110 border-[#e9cda2] ring-2 ring-[#e9cda266]" : "border-[#ffffff33]"
                }`}
                onClick={() => setWallColor(swatch.hex)}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-[#d2c4ae] block">Floor Finish</label>
          <div className="flex flex-wrap gap-2">
            {colorSwatches.map((swatch) => (
              <button
                key={`floor-${swatch.hex}`}
                type="button"
                title={swatch.label}
                style={{ backgroundColor: swatch.hex }}
                className={`size-6 rounded-full border transition-transform ${
                  floorColor === swatch.hex ? "scale-110 border-[#e9cda2] ring-2 ring-[#e9cda266]" : "border-[#ffffff33]"
                }`}
                onClick={() => setFloorColor(swatch.hex)}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-[#d2c4ae] block">Sheer Curtain Tone</label>
          <div className="flex flex-wrap gap-2">
            {colorSwatches.map((swatch) => (
              <button
                key={`curtain-${swatch.hex}`}
                type="button"
                title={swatch.label}
                style={{ backgroundColor: swatch.hex }}
                className={`size-6 rounded-full border transition-transform ${
                  curtainColor === swatch.hex ? "scale-110 border-[#e9cda2] ring-2 ring-[#e9cda266]" : "border-[#ffffff33]"
                }`}
                onClick={() => setCurtainColor(swatch.hex)}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="pt-2 border-t border-[#ffffff1a] flex justify-end">
        <button
          type="button"
          className="px-3 py-1.5 rounded border border-[#ffffff33] text-xs text-[#d2c4ae] hover:text-[#f6e6cc] hover:border-[#e9cda2] transition-colors"
          onClick={resetCustomization}
        >
          Reset All Customizations
        </button>
      </div>
    </div>
  );
}