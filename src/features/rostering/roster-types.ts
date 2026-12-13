export type RosterEmployee = {
  id: string;
  name: string;
};

export type ShiftStatus = "Draft" | "Published";

export type Shift = {
  id: string;
  employeeId: string | null;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  workplace: string;
  notes: string;
  status: ShiftStatus;
};

export type ShiftFormData = {
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: string;
  workplace: string;
  notes: string;
};

export type RosterFilter = "All" | "Draft" | "Published" | "Open";

export type RosterView = "week" | "month";
