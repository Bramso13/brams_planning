import type { PlannedTask, TimeSlot, PlanningConfig } from "./types";
import { addMinutesToTime, getMinutesBetween } from "@/lib/utils/time";
import { generatePlanning } from "./scheduler";

export function generateTimeSlots(
  tasks: PlannedTask[],
  config: PlanningConfig,
  baseDate: Date = new Date()
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const { start, end } = {
    start: new Date(baseDate),
    end: new Date(baseDate),
  };
  start.setHours(parseInt(config.workDayStart.split(":")[0]), parseInt(config.workDayStart.split(":")[1]), 0, 0);
  end.setHours(parseInt(config.workDayEnd.split(":")[0]), parseInt(config.workDayEnd.split(":")[1]), 0, 0);

  // Créer les slots pour les tâches planifiées
  for (const task of tasks) {
    slots.push({
      id: `task-${task.id}`,
      startTime: task.startTime,
      endTime: task.endTime,
      task,
    });
  }

  // Détecter les créneaux libres et ajouter un slot pour nouvelles tâches si nécessaire
  const remainingTasks = tasks.length;
  const lastTaskEnd = tasks.length > 0 ? tasks[tasks.length - 1].endTime : start;
  const remainingMinutes = getMinutesBetween(lastTaskEnd, end);
  const remainingHours = remainingMinutes / 60;

  if (
    remainingTasks < config.newTaskSlotThreshold.remainingTasks ||
    remainingHours < config.newTaskSlotThreshold.remainingHours
  ) {
    // Ajouter un slot pour créer de nouvelles tâches
    const newTaskSlotStart = tasks.length > 0 ? tasks[tasks.length - 1].endTime : start;
    const newTaskSlotDuration = Math.min(60, remainingMinutes); // 1h max ou le temps restant

    slots.push({
      id: "new-task-slot",
      startTime: newTaskSlotStart,
      endTime: addMinutesToTime(newTaskSlotStart, newTaskSlotDuration),
      isNewTaskSlot: true,
    });
  }

  // Trier les slots par heure de début
  return slots.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}

export function shouldShowNewTaskSlot(
  tasks: PlannedTask[],
  config: PlanningConfig,
  baseDate: Date = new Date()
): boolean {
  const end = new Date(baseDate);
  end.setHours(parseInt(config.workDayEnd.split(":")[0]), parseInt(config.workDayEnd.split(":")[1]), 0, 0);

  const remainingTasks = tasks.length;
  const lastTaskEnd = tasks.length > 0 ? tasks[tasks.length - 1].endTime : new Date(baseDate);
  const remainingMinutes = getMinutesBetween(lastTaskEnd, end);
  const remainingHours = remainingMinutes / 60;

  return (
    remainingTasks < config.newTaskSlotThreshold.remainingTasks ||
    remainingHours < config.newTaskSlotThreshold.remainingHours
  );
}

