import { create } from "zustand";

export interface StudyActivitySnapshot {
  examTypeId: string | null;
  sectionTypeId: string | null;
  activityLabel: string | null;
  progressSummary: string | null;
  isStudying: boolean;
}

interface StudyActivityStore extends StudyActivitySnapshot {
  focusTimerEnabled: boolean;
  setActivity: (patch: Partial<StudyActivitySnapshot>) => void;
  clearActivity: () => void;
  setFocusTimerEnabled: (enabled: boolean) => void;
}

const initialSnapshot: StudyActivitySnapshot = {
  examTypeId: null,
  sectionTypeId: null,
  activityLabel: null,
  progressSummary: null,
  isStudying: false,
};

export const useStudyActivityStore = create<StudyActivityStore>((set) => ({
  ...initialSnapshot,
  focusTimerEnabled: false,
  setActivity: (patch) => set((state) => ({ ...state, ...patch })),
  clearActivity: () => set({ ...initialSnapshot }),
  setFocusTimerEnabled: (enabled) => set({ focusTimerEnabled: enabled }),
}));
