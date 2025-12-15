import type { LinearIssue } from "@/types/linear";
import type { PlannedTask, PlanningConfig } from "./types";
import {
  parseTime,
  addMinutesToTime,
  getMinutesBetween,
  getWorkDaySlots,
} from "@/lib/utils/time";

export function sortIssuesByPriority(issues: LinearIssue[]): LinearIssue[] {
  return [...issues].sort((a, b) => {
    // Priorité décroissante (High = 1, Medium = 2, Low = 3, None = 0)
    if (a.priority !== b.priority) {
      if (a.priority === 0) return 1;
      if (b.priority === 0) return -1;
      return a.priority - b.priority;
    }

    // Si même priorité, trier par deadline
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;

    return 0;
  });
}

export function sortIssuesByDeadline(issues: LinearIssue[]): LinearIssue[] {
  return [...issues].sort((a, b) => {
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;

    // Si pas de deadline, trier par priorité
    if (a.priority !== b.priority) {
      if (a.priority === 0) return 1;
      if (b.priority === 0) return -1;
      return a.priority - b.priority;
    }

    return 0;
  });
}

export function sortIssuesMixed(issues: LinearIssue[]): LinearIssue[] {
  return [...issues].sort((a, b) => {
    // Score combiné : priorité + urgence deadline
    const getScore = (issue: LinearIssue): number => {
      let score = 0;

      // Priorité (plus bas = mieux)
      if (issue.priority > 0) {
        score += issue.priority * 100;
      } else {
        score += 400; // Pas de priorité = moins important
      }

      // Deadline (plus proche = plus urgent)
      if (issue.dueDate) {
        const daysUntilDue = Math.ceil(
          (new Date(issue.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        );
        if (daysUntilDue < 0) score += 1000; // En retard
        else if (daysUntilDue === 0) score += 500; // Aujourd'hui
        else if (daysUntilDue <= 1) score += 200; // Demain
        else if (daysUntilDue <= 3) score += 100; // Cette semaine
      }

      return score;
    };

    return getScore(a) - getScore(b);
  });
}

export function estimateTaskDuration(issue: LinearIssue, defaultDuration: number = 60): number {
  // Si Linear a un estimate (en points), convertir en minutes
  // 1 point = 1h par défaut, mais on peut ajuster
  if (issue.estimate) {
    return issue.estimate * 60; // Convertir heures en minutes
  }

  // Sinon, utiliser une durée par défaut basée sur la priorité
  if (issue.priority === 1) return 90; // High priority = plus de temps
  if (issue.priority === 2) return 60; // Medium
  if (issue.priority === 3) return 45; // Low

  return defaultDuration;
}

export function generatePlanning(
  issues: LinearIssue[],
  config: PlanningConfig,
  sortMethod: "priority" | "deadline" | "mixed" = "mixed"
): PlannedTask[] {
  const baseDate = new Date();
  const { start, end } = getWorkDaySlots(config.workDayStart, config.workDayEnd, baseDate);
  const availableMinutes = getMinutesBetween(start, end);

  // Trier les issues selon la méthode choisie
  let sortedIssues: LinearIssue[];
  switch (sortMethod) {
    case "priority":
      sortedIssues = sortIssuesByPriority(issues);
      break;
    case "deadline":
      sortedIssues = sortIssuesByDeadline(issues);
      break;
    case "mixed":
    default:
      sortedIssues = sortIssuesMixed(issues);
      break;
  }

  const plannedTasks: PlannedTask[] = [];
  let currentTime = new Date(start);
  let order = 0;

  for (const issue of sortedIssues) {
    const duration = estimateTaskDuration(issue);
    const endTime = addMinutesToTime(currentTime, duration);

    // Vérifier si on dépasse la fin de journée
    if (endTime > end) {
      break; // Plus de temps disponible
    }

    plannedTasks.push({
      id: issue.id,
      issue,
      startTime: new Date(currentTime),
      endTime: new Date(endTime),
      duration,
      order: order++,
    });

    // Avancer le temps avec une pause entre les tâches
    currentTime = addMinutesToTime(endTime, config.breakDuration);
  }

  return plannedTasks;
}

