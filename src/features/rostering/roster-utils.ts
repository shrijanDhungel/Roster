import { Shift } from "./roster-types";

// Get today's date using the browser's local calendar.
export function getToday(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Add or subtract calendar days.
export function addDays(date: string, amount: number): string {
  const result = new Date(`${date}T00:00:00Z`);

  result.setUTCDate(result.getUTCDate() + amount);

  return result.toISOString().slice(0, 10);
}

// Get Monday of the selected week.
export function getWeekStart(date: string): string {
  const currentDate = new Date(`${date}T00:00:00Z`);

  const day = currentDate.getUTCDay();
  const difference = day === 0 ? -6 : 1 - day;

  return addDays(date, difference);
}

// Generate seven days for the weekly roster.
export function getWeekDays(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
}

// Format calendar dates without time zone shifting.
export function formatDate(
  date: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("en-AU", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

// Convert HH:mm into minutes.
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

// Calculate shift duration before unpaid breaks.
export function getShiftDuration(startTime: string, endTime: string): number {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  if (end === start) {
    return 0;
  }

  return end < start ? 1440 - start + end : end - start;
}

// Calculate planned working minutes.
export function getWorkingMinutes(shift: Shift): number {
  return Math.max(
    0,
    getShiftDuration(shift.startTime, shift.endTime) - shift.breakMinutes,
  );
}

// Display working minutes as hours and minutes.
export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

// Identify shifts crossing midnight.
export function isOvernight(shift: Shift): boolean {
  return timeToMinutes(shift.endTime) < timeToMinutes(shift.startTime);
}

// Represent a shift on a continuous calendar timeline.
// UTC is used here for date arithmetic only.
function getShiftInterval(shift: Shift) {
  const dayStart = Date.parse(`${shift.date}T00:00:00Z`) / 60000;

  const start = dayStart + timeToMinutes(shift.startTime);

  const end = start + getShiftDuration(shift.startTime, shift.endTime);

  return { start, end };
}

// Detect overlapping shifts for the same employee.
export function hasShiftConflict(candidate: Shift, shifts: Shift[]): boolean {
  if (!candidate.employeeId) {
    return false;
  }

  const candidateInterval = getShiftInterval(candidate);

  return shifts.some((shift) => {
    if (
      shift.id === candidate.id ||
      shift.employeeId !== candidate.employeeId
    ) {
      return false;
    }

    const existingInterval = getShiftInterval(shift);

    return (
      candidateInterval.start < existingInterval.end &&
      existingInterval.start < candidateInterval.end
    );
  });
}

// Validate a calendar date.
export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

// Validate a shift time.
export function isValidTime(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

// Get the first day of a calendar month.
export function getMonthStart(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

// Navigate to the first day of another calendar month.
export function addMonths(date: string, amount: number): string {
  const result = new Date(`${getMonthStart(date)}T00:00:00Z`);

  result.setUTCMonth(result.getUTCMonth() + amount);

  return result.toISOString().slice(0, 10);
}

// Generate every calendar day within a month.
export function getMonthDays(date: string): string[] {
  const monthStart = getMonthStart(date);

  const current = new Date(`${monthStart}T00:00:00Z`);

  const year = current.getUTCFullYear();
  const month = current.getUTCMonth();

  const totalDays = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  return Array.from({ length: totalDays }, (_, index) =>
    addDays(monthStart, index),
  );
}
