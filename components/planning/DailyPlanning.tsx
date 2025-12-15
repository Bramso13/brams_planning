"use client";

import { useEffect, useMemo } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { usePlanningStore } from "@/store/planningStore";
import { generatePlanning } from "@/lib/planning/scheduler";
import { generateTimeSlots } from "@/lib/planning/generator";
import { TimeSlot } from "./TimeSlot";
import { NewTaskSlot } from "./NewTaskSlot";
import { formatTime } from "@/lib/utils/time";

export function DailyPlanning() {
  const {
    issues,
    plannedTasks,
    timeSlots,
    config,
    preferences,
    setPlannedTasks,
    setTimeSlots,
    reorderTask,
    updateTaskTime,
  } = usePlanningStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Générer le planning automatiquement quand les issues ou la config changent
  useEffect(() => {
    if (issues.length === 0 || !preferences.autoSchedule) return;

    const tasks = generatePlanning(issues, config, preferences.prioritizeBy);
    const slots = generateTimeSlots(tasks, config);
    setPlannedTasks(tasks);
    setTimeSlots(slots);
  }, [issues, config, preferences, setPlannedTasks, setTimeSlots]);

  // Générer les heures de la journée
  const hours = useMemo(() => {
    const startHour = parseInt(config.workDayStart.split(":")[0]);
    const endHour = parseInt(config.workDayEnd.split(":")[0]);
    const hoursList = [];
    for (let h = startHour; h <= endHour; h++) {
      hoursList.push(h);
    }
    return hoursList;
  }, [config]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const activeTask = plannedTasks.find((t) => t.id === active.id);
    const overTask = plannedTasks.find((t) => t.id === over.id);

    if (!activeTask || !overTask) {
      return;
    }

    // Réorganiser les tâches
    reorderTask(active.id as string, overTask.order);
    
    // Régénérer les time slots avec le nouvel ordre
    const reorderedTasks = [...plannedTasks];
    const activeIndex = reorderedTasks.findIndex((t) => t.id === active.id);
    const overIndex = reorderedTasks.findIndex((t) => t.id === over.id);
    
    const [removed] = reorderedTasks.splice(activeIndex, 1);
    reorderedTasks.splice(overIndex, 0, removed);
    
    // Recalculer les heures pour toutes les tâches
    const baseDate = new Date();
    const { start } = {
      start: new Date(baseDate),
    };
    start.setHours(parseInt(config.workDayStart.split(":")[0]), parseInt(config.workDayStart.split(":")[1]), 0, 0);
    
    let currentTime = new Date(start);
    const updatedTasks = reorderedTasks.map((task) => {
      const startTime = new Date(currentTime);
      const endTime = new Date(currentTime.getTime() + task.duration * 60 * 1000);
      currentTime = new Date(endTime.getTime() + config.breakDuration * 60 * 1000);
      
      return {
        ...task,
        startTime,
        endTime,
      };
    });

    setPlannedTasks(updatedTasks);
    const newSlots = generateTimeSlots(updatedTasks, config);
    setTimeSlots(newSlots);
  };

  if (plannedTasks.length === 0 && issues.length > 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        Aucune tâche planifiée. Activez la planification automatique dans les paramètres.
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Planning du jour
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {new Date().toLocaleDateString("fr-FR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-[100px_1fr] gap-4">
          {/* Colonne des heures */}
          <div className="space-y-0">
            {hours.map((hour) => (
              <div
                key={hour}
                className="h-20 flex items-start justify-end pr-4 text-sm text-gray-500 dark:text-gray-400 border-r border-gray-200 dark:border-gray-700"
              >
                {formatTime(
                  new Date(new Date().setHours(hour, 0, 0, 0))
                )}
              </div>
            ))}
          </div>

          {/* Colonne du planning */}
          <div className="space-y-2">
            {timeSlots.length > 0 ? (
              <SortableContext
                items={plannedTasks.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
              >
                {timeSlots.map((slot) => {
                  if (slot.isNewTaskSlot) {
                    return <NewTaskSlot key={slot.id} slot={slot} />;
                  }
                  return <TimeSlot key={slot.id} slot={slot} />;
                })}
              </SortableContext>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                Aucune tâche planifiée pour le moment
              </div>
            )}
          </div>
        </div>
      </DndContext>
    </div>
  );
}

