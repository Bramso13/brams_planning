import type { LinearIssue } from "@/types/linear";

export interface PlannedTask {
  id: string;
  issue: LinearIssue;
  startTime: Date;
  endTime: Date;
  duration: number; // en minutes
  order: number;
}

export interface TimeSlot {
  id: string;
  startTime: Date;
  endTime: Date;
  task?: PlannedTask;
  isNewTaskSlot?: boolean;
}

export interface PlanningConfig {
  workDayStart: string; // Format "HH:mm"
  workDayEnd: string; // Format "HH:mm"
  workDayDuration: number; // en minutes
  breakDuration: number; // en minutes entre les tâches
  newTaskSlotThreshold: {
    remainingTasks: number;
    remainingHours: number;
  };
}

export interface PlanningPreferences {
  prioritizeBy: "priority" | "deadline" | "mixed";
  autoSchedule: boolean;
}

