import { create } from "zustand";

type ExperienceState = {
  view: "entry" | "residence";
  resetToken: number;
  enter: () => void;
  leave: () => void;
  resetCamera: () => void;
};

export const useExperience = create<ExperienceState>((set) => ({
  view: "entry",
  resetToken: 0,
  enter: () => set({ view: "residence" }),
  leave: () => set({ view: "entry", resetToken: 0 }),
  resetCamera: () => set(({ resetToken }) => ({ resetToken: resetToken + 1 })),
}));
