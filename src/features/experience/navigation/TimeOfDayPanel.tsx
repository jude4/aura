import { type TimeOfDay, useExperience } from "../store";

const timePresets: { id: TimeOfDay; label: string; hour: number; description: string }[] = [
  { id: "sunrise", label: "Sunrise", hour: 6, description: "Warm golden light low on the horizon" },
  { id: "morning", label: "Morning", hour: 9, description: "Crisp bright morning daylight" },
  { id: "midday", label: "Midday", hour: 12, description: "Direct overhead sunlight with high contrast" },
  { id: "afternoon", label: "Afternoon", hour: 15, description: "Softening warm late afternoon sunlight" },
  { id: "sunset", label: "Sunset", hour: 18, description: "Vibrant orange and pink twilight tones" },
  { id: "bluehour", label: "Blue Hour", hour: 19.5, description: "Deep indigo sky with ambient twilight glow" },
  { id: "midnight", label: "Midnight", hour: 0, description: "Atmospheric dark blue starlight and interior warmth" },
];

export function TimeOfDayPanel() {
  const timeHour = useExperience((state) => state.timeHour);
  const setTimeHour = useExperience((state) => state.setTimeHour);
  const setTimeOfDay = useExperience((state) => state.setTimeOfDay);
  const isAutoTimeProgression = useExperience((state) => state.isAutoTimeProgression);
  const setAutoTimeProgression = useExperience((state) => state.setAutoTimeProgression);

  const formatTimeLabel = (hour: number) => {
    const h = Math.floor(hour);
    const m = Math.floor((hour - h) * 60);
    const formattedHour = h % 12 === 0 ? 12 : h % 12;
    const ampm = h >= 12 ? "PM" : "AM";
    const formattedMinute = m < 10 ? `0${m}` : m;
    return `${formattedHour}:${formattedMinute} ${ampm}`;
  };

  return (
    <div className="time-of-day-panel space-y-6 text-sm text-[#f6e6cc]">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-medium text-[#f6e6cc]">Continuous Time Cycle</h3>
          <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#ffffff1a] text-[#e9cda2]">
            {formatTimeLabel(timeHour)}
          </span>
        </div>

        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={23.99}
            step={0.1}
            value={timeHour}
            onChange={(event) => setTimeHour(parseFloat(event.target.value))}
            className="w-full accent-[#e9cda2] bg-[#ffffff1a] rounded cursor-pointer h-1.5"
          />
          <div className="flex justify-between text-[0.65rem] text-[#b5a795]">
            <span>12 AM</span>
            <span>6 AM</span>
            <span>12 PM</span>
            <span>6 PM</span>
            <span>12 AM</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[#d2c4ae]">Automatic Time Progression</span>
          <button
            type="button"
            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isAutoTimeProgression ? "bg-[#e9cda2]" : "bg-[#ffffff33]"
            }`}
            onClick={() => setAutoTimeProgression(!isAutoTimeProgression)}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#17251f] shadow ring-0 transition duration-200 ease-in-out ${
                isAutoTimeProgression ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-serif text-lg font-medium text-[#f6e6cc]">Time Presets</h3>
        <p className="text-xs text-[#d2c4ae]">Select an atmospheric time of day.</p>
        <div className="grid grid-cols-2 gap-2">
          {timePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`flex flex-col items-start p-2.5 rounded border text-left transition-colors ${
                Math.abs(timeHour - preset.hour) < 1.0
                  ? "border-[#e9cda2] bg-[#2d3a31]"
                  : "border-[#ffffff1a] bg-[#1a231e] hover:border-[#ffffff33]"
              }`}
              onClick={() => setTimeOfDay(preset.id)}
            >
              <span className="font-medium text-xs text-[#f6e6cc]">{preset.label}</span>
              <span className="text-[0.65rem] text-[#b5a795] line-clamp-1 mt-0.5">{preset.description}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}