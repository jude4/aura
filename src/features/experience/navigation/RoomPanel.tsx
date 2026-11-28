import { X } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef } from "react";

export type RoomPanelId = "help" | "views" | "graphics" | "customization" | "time";

const titles: Record<RoomPanelId, string> = {
  help: "Navigation help",
  views: "Choose a viewpoint",
  graphics: "Graphics",
  customization: "Customization",
  time: "Time of day",
};

export function RoomPanel({
  panel,
  onClose,
  children,
}: {
  panel: RoomPanelId | null;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (panel && !element.open) element.showModal();
    if (!panel && element.open) element.close();
  }, [panel]);

  return (
    <dialog
      ref={dialog}
      className="room-panel"
      aria-labelledby="room-panel-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {panel && (
        <div className="room-panel-content">
          <header className="room-panel-header">
            <h2 id="room-panel-title">{titles[panel]}</h2>
            <button className="scene-button icon-button" type="button" aria-label="Close panel" onClick={onClose}>
              <X aria-hidden="true" size={18} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
