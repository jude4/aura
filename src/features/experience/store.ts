import { create } from "zustand";

type ExperienceState = {
  resetToken: number;
  resetCamera: () => void;
};

export const useExperience = create<ExperienceState>((set) => ({
  resetToken: 0,
  resetCamera: () => set(({ resetToken }) => ({ resetToken: resetToken + 1 })),
}));
