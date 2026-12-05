import { create } from "zustand";
import { persist } from "zustand/middleware";

type Preferences = { folder: string; collapsed: boolean; postId?: string; closedGroups?: string[] };
export const defaultPreferences: Preferences = { folder: "", collapsed: false };

type State = {
  byCourse: Record<string, Preferences>;
  update: (id: string, changes: Partial<Preferences>) => void;
};

export const usePreferences = create<State>()(persist((set) => ({
  byCourse: {},
  update: (id, changes) => set(({ byCourse }) => ({
    byCourse: { ...byCourse, [id]: { ...defaultPreferences, ...byCourse[id], ...changes } },
  })),
}), { name: "pazza-view-preferences", partialize: ({ byCourse }) => ({ byCourse }) }));
