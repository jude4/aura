"use client";

import { Check, Flame, Home, Lightbulb, Monitor, Thermometer, Volume2, Wind } from "lucide-react";
import { type SmartHomeMode, useExperience } from "../store";

const smartHomeModes: { id: SmartHomeMode; label: string; description: string }[] = [
  { id: "morning", label: "Morning", description: "Bright and energetic start" },
  { id: "relaxation", label: "Relaxation", description: "Warm lighting and fireplace" },
  { id: "movie-night", label: "Movie Night", description: "Dark room and television" },
  { id: "focus", label: "Focus", description: "Cool bright productivity" },
  { id: "evening", label: "Evening", description: "Cozy atmosphere" },
  { id: "sleep", label: "Sleep", description: "All lights off" },
];

export function SmartHomePanel() {
  const store = useExperience();

  return (
    <div className="smart-home-panel space-y-6 text-sm text-[#f6e6cc]">
      <section className="space-y-3">
        <h3 className="font-serif text-lg font-medium flex items-center gap-2">
          <Home size={18} /> Modes
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {smartHomeModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className="flex flex-col items-start p-3 rounded border border-[#ffffff1a] bg-[#1a231e] hover:border-[#e9cda2] transition-colors text-left"
              onClick={() => store.applySmartHomeMode(mode.id)}
            >
              <span className="font-medium text-xs">{mode.label}</span>
              <span className="text-[0.65rem] text-[#b5a795] mt-0.5">{mode.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-[#ffffff1a] pt-4">
        <h3 className="font-serif text-lg font-medium flex items-center gap-2">
          <Lightbulb size={18} /> Lighting
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Main Lights</span>
            <button
              className={`w-10 h-5 rounded-full transition-colors relative ${store.livingRoomLightsOn ? "bg-[#e9cda2]" : "bg-[#ffffff33]"}`}
              onClick={() => store.setLivingRoomLightsOn(!store.livingRoomLightsOn)}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-[#17251f] transition-transform ${store.livingRoomLightsOn ? "translate-x-5.5" : "translate-x-0.5"}`} />
            </button>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#b5a795]">
              <span>Intensity</span>
              <span>{Math.round(store.livingRoomLightsIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={store.livingRoomLightsIntensity}
              onChange={(e) => store.setLivingRoomLightsIntensity(parseFloat(e.target.value))}
              className="w-full accent-[#e9cda2]"
            />
          </div>
        </div>
      </section>

      <section className="space-y-3 border-t border-[#ffffff1a] pt-4">
        <h3 className="font-serif text-lg font-medium flex items-center gap-2">
          <Thermometer size={18} /> Climate
        </h3>
        <div className="flex items-center justify-between">
          <div className="text-3xl font-light">{store.thermostatTemperature}°C</div>
          <div className="flex gap-1">
            {["off", "heat", "cool"].map((mode) => (
              <button
                key={mode}
                className={`px-3 py-1 rounded text-xs border ${store.thermostatMode === mode ? "border-[#e9cda2] bg-[#2d3a31]" : "border-[#ffffff1a] bg-[#1a231e]"}`}
                onClick={() => store.setThermostatMode(mode as any)}
              >
                {mode.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <input
          type="range"
          min="16"
          max="30"
          step="0.5"
          value={store.thermostatTemperature}
          onChange={(e) => store.setThermostatTemperature(parseFloat(e.target.value))}
          className="w-full accent-[#e9cda2]"
        />
      </section>

      <section className="grid grid-cols-2 gap-4 border-t border-[#ffffff1a] pt-4">
        <div className="space-y-2">
          <h3 className="font-serif font-medium flex items-center gap-2"><Flame size={16} /> Fireplace</h3>
          <button
            className={`w-full py-2 rounded border text-xs ${store.fireplaceOn ? "border-[#e9cda2] bg-[#2d3a31]" : "border-[#ffffff1a] bg-[#1a231e]"}`}
            onClick={() => store.setFireplaceOn(!store.fireplaceOn)}
          >
            {store.fireplaceOn ? "ON" : "OFF"}
          </button>
        </div>
        <div className="space-y-2">
          <h3 className="font-serif font-medium flex items-center gap-2"><Monitor size={16} /> TV</h3>
          <button
            className={`w-full py-2 rounded border text-xs ${store.televisionOn ? "border-[#e9cda2] bg-[#2d3a31]" : "border-[#ffffff1a] bg-[#1a231e]"}`}
            onClick={() => store.setTelevisionOn(!store.televisionOn)}
          >
            {store.televisionOn ? "ON" : "OFF"}
          </button>
        </div>
      </section>
    </div>
  );
}
