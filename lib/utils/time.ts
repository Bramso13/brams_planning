import { format, parse, addMinutes, differenceInMinutes, isBefore, isAfter } from "date-fns";

export function parseTime(timeString: string, baseDate: Date = new Date()): Date {
  const [hours, minutes] = timeString.split(":").map(Number);
  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function formatTime(date: Date): string {
  return format(date, "HH:mm");
}

export function addMinutesToTime(time: Date, minutes: number): Date {
  return addMinutes(time, minutes);
}

export function getMinutesBetween(start: Date, end: Date): number {
  return differenceInMinutes(end, start);
}

export function isTimeBefore(time1: Date, time2: Date): boolean {
  return isBefore(time1, time2);
}

export function isTimeAfter(time1: Date, time2: Date): boolean {
  return isAfter(time1, time2);
}

export function getWorkDaySlots(
  startTime: string,
  endTime: string,
  baseDate: Date = new Date()
): { start: Date; end: Date } {
  return {
    start: parseTime(startTime, baseDate),
    end: parseTime(endTime, baseDate),
  };
}

