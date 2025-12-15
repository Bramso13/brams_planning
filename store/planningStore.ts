import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LinearIssue } from "@/types/linear";
import type {
  PlannedTask,
  TimeSlot,
  PlanningConfig,
  PlanningPreferences,
} from "@/lib/planning/types";

interface PlanningState {
  // Linear
  apiKey: string | null;
  issues: LinearIssue[];
  reviewIssues: LinearIssue[];
  completedIssues: LinearIssue[];
  lastSyncTime: Date | null;
  activeTab: "todo" | "review" | "stats";
  isLoading: boolean;
  error: string | null;
  syncCooldown: number; // Temps restant avant prochaine sync possible (en secondes)
  statusMessage: string | null;

  // Planning
  plannedTasks: PlannedTask[];
  timeSlots: TimeSlot[];
  config: PlanningConfig;
  preferences: PlanningPreferences;

  // Actions
  setApiKey: (key: string | null) => void;
  setIssues: (issues: LinearIssue[]) => void;
  setReviewIssues: (issues: LinearIssue[]) => void;
  setCompletedIssues: (issues: LinearIssue[]) => void;
  setLastSyncTime: (time: Date | null) => void;
  setSyncCooldown: (seconds: number) => void;
  setStatusMessage: (message: string | null) => void;
  setActiveTab: (tab: "todo" | "review" | "stats") => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPlannedTasks: (tasks: PlannedTask[]) => void;
  setTimeSlots: (slots: TimeSlot[]) => void;
  updateConfig: (config: Partial<PlanningConfig>) => void;
  updatePreferences: (prefs: Partial<PlanningPreferences>) => void;
  reorderTask: (taskId: string, newOrder: number) => void;
  updateTaskTime: (taskId: string, startTime: Date, endTime: Date) => void;
}

const defaultConfig: PlanningConfig = {
  workDayStart: "09:00",
  workDayEnd: "18:00",
  workDayDuration: 8 * 60, // 8 heures en minutes
  breakDuration: 15, // 15 minutes entre les tâches
  newTaskSlotThreshold: {
    remainingTasks: 3,
    remainingHours: 2,
  },
};

const defaultPreferences: PlanningPreferences = {
  prioritizeBy: "mixed",
  autoSchedule: true,
};

export const usePlanningStore = create<PlanningState>()(
  persist(
    (set) => ({
      apiKey: null,
      issues: [],
      reviewIssues: [],
      completedIssues: [],
      lastSyncTime: null,
      activeTab: "todo",
      isLoading: false,
      error: null,
      syncCooldown: 0,
      statusMessage: null,
      plannedTasks: [],
      timeSlots: [],
      config: defaultConfig,
      preferences: defaultPreferences,

      setApiKey: (key) => set({ apiKey: key }),
      setIssues: (issues) => set({ issues }),
      setReviewIssues: (issues) => set({ reviewIssues: issues }),
      setCompletedIssues: (issues) => set({ completedIssues: issues }),
      setLastSyncTime: (time) => set({ lastSyncTime: time }),
      setSyncCooldown: (seconds) => set({ syncCooldown: seconds }),
      setStatusMessage: (message) => set({ statusMessage: message }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setPlannedTasks: (tasks) => set({ plannedTasks: tasks }),
      setTimeSlots: (slots) => set({ timeSlots: slots }),
      updateConfig: (newConfig) =>
        set((state) => ({
          config: { ...state.config, ...newConfig },
        })),
      updatePreferences: (newPrefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...newPrefs },
        })),
      reorderTask: (taskId, newOrder) =>
        set((state) => {
          const tasks = [...state.plannedTasks];
          const taskIndex = tasks.findIndex((t) => t.id === taskId);
          if (taskIndex === -1) return state;

          const task = tasks[taskIndex];
          tasks.splice(taskIndex, 1);
          tasks.splice(newOrder, 0, task);

          // Mettre à jour les ordres
          const updatedTasks = tasks.map((t, index) => ({
            ...t,
            order: index,
          }));

          return { plannedTasks: updatedTasks };
        }),
      updateTaskTime: (taskId, startTime, endTime) =>
        set((state) => {
          const tasks = state.plannedTasks.map((task) => {
            if (task.id === taskId) {
              return {
                ...task,
                startTime,
                endTime,
                duration:
                  (endTime.getTime() - startTime.getTime()) / (1000 * 60),
              };
            }
            return task;
          });

          return { plannedTasks: tasks };
        }),
    }),
    {
      name: "planning-storage",
      partialize: (state) => ({
        config: state.config,
        preferences: state.preferences,
        activeTab: state.activeTab,
      }),
    }
  )
);
