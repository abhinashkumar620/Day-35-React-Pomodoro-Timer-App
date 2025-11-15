import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useGoal = create(
  persist(
    (set) => ({
      goals: [],
      addGoal: (goal) =>
        set((state) => ({
          goals: [...state.goals, goal]
        })),
      setGoals: (goals) => set(() => ({ goals }))
    }),
    { name: 'goals-storage' }
  )
);
