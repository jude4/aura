import { type WalkSpeed, useExperience, walkSpeeds } from "../store";

export function NavigationHelp() {
  const speed = useExperience((state) => state.walkSpeed);
  const setSpeed = useExperience((state) => state.setWalkSpeed);

  return (
    <div className="navigation-help">
      <section>
        <h3>Walk</h3>
        <p>Focus the scene and move with WASD or the arrow keys. Select <strong>Lock mouse</strong> to look around. Press Escape to release the mouse or H to open this help. You can also drag to look.</p>
        <p>On touch screens, hold the direction controls to move and drag the scene to look.</p>
      </section>
      <section>
        <h3>Guided</h3>
        <p>Select a floor marker or choose a stop from <strong>Views</strong>. Drag to look around, or focus the scene and use the arrow keys. Scroll, pinch, or press + and − to zoom.</p>
      </section>
      <label className="graphics-field">
        <span>Walk speed</span>
        <select value={speed} onChange={(event) => setSpeed(event.currentTarget.value as WalkSpeed)}>
          {Object.entries(walkSpeeds).map(([key, option]) => (
            <option value={key} key={key}>{option.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
