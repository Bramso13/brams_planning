"use client";

import { formatTime } from "@/lib/utils/time";
import type { TimeSlot as TimeSlotType } from "@/lib/planning/types";
import { TaskCard } from "./TaskCard";

interface TimeSlotProps {
  slot: TimeSlotType;
  hourHeight?: number;
}

export function TimeSlot({ slot, hourHeight = 80 }: TimeSlotProps) {
  if (!slot.task) {
    return null;
  }

  const slotHeight = Math.max((slot.task.duration / 60) * hourHeight, 60);

  return (
    <div
      className="mb-2"
      style={{ minHeight: `${slotHeight}px` }}
    >
      <TaskCard task={slot.task} />
    </div>
  );
}

