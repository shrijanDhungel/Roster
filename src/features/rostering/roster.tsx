"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  Search,
  Send,
  UserPlus,
  UsersRound,
  Clock3,
  CheckCircle2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  getToday,
  addDays,
  getWeekStart,
  getWeekDays,
  formatDate,
  formatMinutes,
  getWorkingMinutes,
  getShiftDuration,
  hasShiftConflict,
  isOvernight,
  isValidDate,
  isValidTime,
} from "./roster-utils";
import RosterStats from "./roster-stats";
import ShiftForm from "./shift-form";
import {
  RosterEmployee,
  RosterFilter,
  Shift,
  ShiftFormData,
} from "./roster-types";

type Editor = {
  id: string | null;
  values: ShiftFormData;
};

// Keep the current calendar date consistent during hydration.
function subscribeToToday(callback: () => void) {
  const timer = window.setInterval(callback, 60000);

  return () => window.clearInterval(timer);
}

function getServerToday() {
  return "";
}

// Generate an empty shift form.
function createEmptyForm(date = "", employeeId = ""): ShiftFormData {
  return {
    employeeId,
    date,
    startTime: "",
    endTime: "",
    breakMinutes: "",
    workplace: "",
    notes: "",
  };
}

// Display employee initials.
function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Roster() {
  // No predefined employees or shifts.
  const [employees, setEmployees] = useState<RosterEmployee[]>([]);

  const [shifts, setShifts] = useState<Shift[]>([]);

  // Calendar navigation
  const today = useSyncExternalStore(
    subscribeToToday,
    getToday,
    getServerToday,
  );

  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  // Search and filters
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RosterFilter>("All");

  // Shift editor
  const [editor, setEditor] = useState<Editor | null>(null);

  // Temporary employee setup
  const [employeeFormOpen, setEmployeeFormOpen] = useState(false);

  const [employeeName, setEmployeeName] = useState("");
  const [employeeError, setEmployeeError] = useState("");

  // Feedback
  const [notice, setNotice] = useState("");

  const weekStart = selectedWeek || (today ? getWeekStart(today) : "");

  if (!weekStart) {
    return (
      <div className="p-6 text-sm text-muted-foreground">Loading roster...</div>
    );
  }

  const weekDays = getWeekDays(weekStart);
  const weekEnd = weekDays[6];

  const weekShifts = shifts.filter(
    (shift) => shift.date >= weekStart && shift.date <= weekEnd,
  );

  const draftCount = weekShifts.filter(
    (shift) => shift.status === "Draft",
  ).length;

  const query = search.trim().toLowerCase();

  const visibleEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(query),
  );

  const visibleShifts = weekShifts.filter((shift) => {
    if (filter === "All") {
      return true;
    }

    if (filter === "Open") {
      return !shift.employeeId;
    }

    return shift.status === filter;
  });

  const showOpenRow = !query || "open shifts".includes(query);

  const editingShift = shifts.find((shift) => shift.id === editor?.id);

  // Navigate between weeks.
  function navigateWeek(amount: number) {
    setSelectedWeek(addDays(weekStart, amount * 7));
    setNotice("");
  }

  function navigateToday() {
    setSelectedWeek(null);
    setNotice("");
  }

  // Open employee creation form.
  function openEmployeeForm() {
    setEmployeeName("");
    setEmployeeError("");
    setEmployeeFormOpen(true);
  }

  // Add a temporary roster employee.
  function handleAddEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = employeeName.trim();

    if (!name) {
      setEmployeeError("Employee name is required.");
      return;
    }

    const duplicate = employees.some(
      (employee) => employee.name.toLowerCase() === name.toLowerCase(),
    );

    if (duplicate) {
      setEmployeeError(
        "This name already exists in the roster preview. Use a distinguishable name.",
      );
      return;
    }

    setEmployees((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        name,
      },
    ]);

    setEmployeeName("");
    setEmployeeFormOpen(false);
    setEmployeeError("");
    setSearch("");
    setFilter("All");

    setNotice("Employee added to the roster preview.");
  }

  // Open create shift form.
  function openCreateShift(date = "", employeeId = "") {
    setEditor({
      id: null,
      values: createEmptyForm(date, employeeId),
    });

    setNotice("");
  }

  // Open edit shift form.
  function openEditShift(shift: Shift) {
    setEditor({
      id: shift.id,
      values: {
        employeeId: shift.employeeId || "",
        date: shift.date,
        startTime: shift.startTime,
        endTime: shift.endTime,
        breakMinutes: String(shift.breakMinutes),
        workplace: shift.workplace,
        notes: shift.notes,
      },
    });

    setNotice("");
  }

  // Create or update a shift.
  function handleSaveShift(values: ShiftFormData): string | null {
    if (!editor) {
      return "No shift editor is open.";
    }

    if (!isValidDate(values.date)) {
      return "Please select a valid shift date.";
    }

    if (!isValidTime(values.startTime) || !isValidTime(values.endTime)) {
      return "Please enter valid start and end times.";
    }

    if (
      values.employeeId &&
      !employees.some((employee) => employee.id === values.employeeId)
    ) {
      return "The selected employee does not exist.";
    }

    const duration = getShiftDuration(values.startTime, values.endTime);

    if (duration <= 0) {
      return "Start time and end time cannot be identical.";
    }

    const breakMinutes = Number(values.breakMinutes || 0);

    if (!Number.isInteger(breakMinutes) || breakMinutes < 0) {
      return "Break duration must be a non-negative whole number.";
    }

    if (breakMinutes >= duration) {
      return "Break duration must be shorter than the shift.";
    }

    const newShift: Shift = {
      id: editor.id || crypto.randomUUID(),
      employeeId: values.employeeId || null,
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      breakMinutes,
      workplace: values.workplace.trim(),
      notes: values.notes.trim(),
      status: "Draft",
    };

    // Check all shifts, including adjacent weeks.
    if (hasShiftConflict(newShift, shifts)) {
      return "This employee already has an overlapping shift.";
    }

    if (editor.id) {
      setShifts((previous) =>
        previous.map((shift) => (shift.id === editor.id ? newShift : shift)),
      );

      setNotice("Shift updated and saved as draft.");
    } else {
      setShifts((previous) => [...previous, newShift]);

      setNotice("Shift created successfully.");
    }

    setSelectedWeek(getWeekStart(newShift.date));
    setSearch("");
    setFilter("All");
    setEditor(null);

    return null;
  }

  // Delete draft shift.
  function handleDeleteShift() {
    if (!editingShift || editingShift.status !== "Draft") {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this draft shift?",
    );

    if (!confirmed) {
      return;
    }

    setShifts((previous) =>
      previous.filter((shift) => shift.id !== editingShift.id),
    );

    setEditor(null);
    setNotice("Draft shift deleted.");
  }

  // Publish all draft shifts in the selected week.
  function handlePublishRoster() {
    if (draftCount === 0) {
      return;
    }

    const confirmed = window.confirm(
      `Publish ${draftCount} draft shift(s) for the selected week?`,
    );

    if (!confirmed) {
      return;
    }

    setShifts((previous) =>
      previous.map((shift) =>
        shift.date >= weekStart &&
        shift.date <= weekEnd &&
        shift.status === "Draft"
          ? { ...shift, status: "Published" }
          : shift,
      ),
    );

    setFilter("All");

    setNotice(`${draftCount} shift(s) published.`);
  }

  // Copy previous week's roster into an empty week.
  function handleCopyPreviousWeek() {
    if (weekShifts.length > 0) {
      setNotice("Copying is available only when the selected week is empty.");

      return;
    }

    const previousWeekStart = addDays(weekStart, -7);
    const previousWeekEnd = addDays(weekStart, -1);

    const previousShifts = shifts.filter(
      (shift) =>
        shift.date >= previousWeekStart && shift.date <= previousWeekEnd,
    );

    if (previousShifts.length === 0) {
      setNotice("There are no shifts in the previous week to copy.");

      return;
    }

    const copiedShifts: Shift[] = [];
    let skipped = 0;

    for (const shift of previousShifts) {
      const candidate: Shift = {
        ...shift,
        id: crypto.randomUUID(),
        date: addDays(shift.date, 7),
        status: "Draft",
      };

      if (hasShiftConflict(candidate, [...shifts, ...copiedShifts])) {
        skipped++;
        continue;
      }

      copiedShifts.push(candidate);
    }

    setShifts((previous) => [...previous, ...copiedShifts]);

    setSearch("");
    setFilter("All");

    setNotice(
      `${copiedShifts.length} shift(s) copied as drafts.${
        skipped > 0 ? ` ${skipped} conflicting shift(s) skipped.` : ""
      }`,
    );
  }

  // Calendar cell renderer.
  function renderCell(date: string, employeeId: string | null) {
    const cellShifts = visibleShifts
      .filter((shift) => shift.date === date && shift.employeeId === employeeId)
      .sort((first, second) => first.startTime.localeCompare(second.startTime));

    const employeeName =
      employees.find((employee) => employee.id === employeeId)?.name ||
      "open shifts";

    return (
      <td
        key={date}
        className="min-h-28 border-b border-r border-border p-2 align-top"
      >
        <div className="min-h-24 space-y-2">
          {cellShifts.map((shift) => (
            <button
              key={shift.id}
              type="button"
              disabled={Boolean(editor)}
              onClick={() => openEditShift(shift)}
              aria-label={`Edit ${employeeName} shift, ${date}, ${shift.startTime} to ${shift.endTime}`}
              className={`w-full rounded-lg border p-2.5 text-left transition-colors hover:brightness-95 disabled:opacity-60 ${
                !shift.employeeId
                  ? "border-warning/20 bg-warning-soft text-warning-text"
                  : shift.status === "Published"
                    ? "border-success/20 bg-success-soft text-success-text"
                    : "border-primary/20 bg-primary/10 text-primary"
              }`}
            >
              <p className="text-xs font-semibold">
                {shift.startTime} – {shift.endTime}
                {isOvernight(shift) && (
                  <span className="ml-1 text-[10px]">+1</span>
                )}
              </p>

              <p className="mt-1 text-[11px]">
                {formatMinutes(getWorkingMinutes(shift))}
              </p>

              {shift.workplace && (
                <p
                  className="mt-1 truncate text-[10px]"
                  title={shift.workplace}
                >
                  {shift.workplace}
                </p>
              )}

              <p className="mt-2 text-[10px] font-medium">{shift.status}</p>
            </button>
          ))}

          {/* Add shift to this cell */}
          <button
            type="button"
            disabled={Boolean(editor)}
            onClick={() => openCreateShift(date, employeeId || "")}
            aria-label={`Add shift for ${employeeName} on ${date}`}
            className="flex h-9 w-full items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </td>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Rostering
          </h1>

          <p className="text-sm text-muted-foreground">
            Plan, manage and publish your workforce schedules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyPreviousWeek}
            disabled={Boolean(editor) || weekShifts.length > 0}
          >
            <Copy className="size-4" />
            Copy previous week
          </Button>

          <Button
            type="button"
            onClick={handlePublishRoster}
            disabled={Boolean(editor) || draftCount === 0}
          >
            <Send className="size-4" />
            Publish roster
          </Button>
        </div>
      </div>

      {/* =========================================
          ROSTER STATISTICS
      ========================================= */}

      <RosterStats shifts={weekShifts} />

      {/* =========================================
          FEEDBACK
      ========================================= */}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm"
        >
          <CheckCircle2 className="size-5 shrink-0 text-primary" />

          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
            className="ml-auto rounded-md p-1 hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* =========================================
          EMPLOYEE CREATION — TEMPORARY
      ========================================= */}

      {employeeFormOpen && (
        <section className="surface-card p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Add employee to roster</h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Temporary employee setup for the roster preview.
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              aria-label="Close employee form"
              onClick={() => setEmployeeFormOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <form onSubmit={handleAddEmployee} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rosterEmployeeName">Employee name</Label>

              <Input
                id="rosterEmployeeName"
                placeholder="Enter employee name"
                value={employeeName}
                onChange={(event) => {
                  setEmployeeName(event.target.value);
                  setEmployeeError("");
                }}
                maxLength={100}
                required
                className="h-10"
              />
            </div>

            {employeeError && (
              <p role="alert" className="text-sm text-destructive">
                {employeeError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEmployeeFormOpen(false)}
              >
                Cancel
              </Button>

              <Button type="submit">
                <UserPlus className="size-4" />
                Add employee
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* =========================================
          SHIFT FORM
      ========================================= */}

      {editor && (
        <ShiftForm
          employees={employees}
          initialValues={editor.values}
          editing={Boolean(editor.id)}
          status={editingShift?.status}
          onSave={handleSaveShift}
          onCancel={() => setEditor(null)}
          onDelete={handleDeleteShift}
        />
      )}

      {/* =========================================
          WEEKLY CALENDAR
      ========================================= */}

      <section className="surface-card min-w-0 overflow-hidden">
        {/* Calendar toolbar */}
        <div className="space-y-4 border-b border-border p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Week navigation */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigateWeek(-1)}
                disabled={Boolean(editor)}
                aria-label="Previous week"
              >
                <ChevronLeft className="size-4" />
              </Button>

              <div className="flex items-center gap-2 px-1">
                <CalendarDays className="size-4 text-muted-foreground" />

                <span className="text-sm font-semibold">
                  {formatDate(weekStart, {
                    day: "numeric",
                    month: "short",
                  })}
                  {" – "}
                  {formatDate(weekEnd, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => navigateWeek(1)}
                disabled={Boolean(editor)}
                aria-label="Next week"
              >
                <ChevronRight className="size-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={navigateToday}
                disabled={Boolean(editor)}
              >
                Today
              </Button>
            </div>

            {/* Toolbar actions */}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={openEmployeeForm}
                disabled={employeeFormOpen || Boolean(editor)}
              >
                <UserPlus className="size-4" />
                Add employee
              </Button>

              <Button
                type="button"
                onClick={() => openCreateShift()}
                disabled={Boolean(editor)}
              >
                <Plus className="size-4" />
                Add shift
              </Button>
            </div>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                aria-label="Search employees"
                placeholder="Search employees..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 pl-10"
              />
            </div>

            <select
              aria-label="Filter shifts"
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as RosterFilter)
              }
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm sm:w-44"
            >
              <option value="All">All shifts</option>
              <option value="Draft">Draft shifts</option>
              <option value="Published">Published shifts</option>
              <option value="Open">Open shifts</option>
            </select>

            {(search || filter !== "All") && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
                className="h-10"
              >
                <X className="size-4" />
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {/* =========================================
            ROSTER GRID
        ========================================= */}

        <div className="overflow-x-auto">
          <table
            aria-label="Weekly employee roster"
            className="w-full min-w-[1200px] table-fixed border-collapse text-left"
          >
            <colgroup>
              <col className="w-48" />

              {weekDays.map((date) => (
                <col key={date} />
              ))}
            </colgroup>

            <thead>
              <tr>
                {/* Employee column */}
                <th
                  scope="col"
                  className="sticky left-0 z-10 border-b border-r border-border bg-card px-4 py-4"
                >
                  <p className="text-sm font-semibold">Employees</p>

                  <p className="mt-1 text-xs font-normal text-muted-foreground">
                    {employees.length} employees
                  </p>
                </th>

                {/* Calendar day columns */}
                {weekDays.map((date, index) => {
                  const currentDay = date === today;

                  return (
                    <th
                      key={date}
                      scope="col"
                      className={`border-b border-r border-border px-3 py-4 text-center ${
                        currentDay
                          ? "bg-primary/5"
                          : index >= 5
                            ? "bg-muted/50"
                            : "bg-card"
                      }`}
                    >
                      <p className="text-xs font-medium text-muted-foreground">
                        {formatDate(date, {
                          weekday: "short",
                        })}
                      </p>

                      <div
                        className={`mx-auto mt-2 flex size-9 items-center justify-center rounded-full text-lg font-semibold ${
                          currentDay
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground"
                        }`}
                      >
                        {formatDate(date, {
                          day: "numeric",
                        })}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {/* Open shift row */}
              {showOpenRow && (
                <tr>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-b border-r border-border bg-card p-4 align-top"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning-soft text-warning-text">
                        <UsersRound className="size-4" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold">Open shifts</p>

                        <p className="mt-1 text-xs font-normal text-muted-foreground">
                          Unassigned
                        </p>
                      </div>
                    </div>
                  </th>

                  {weekDays.map((date) => renderCell(date, null))}
                </tr>
              )}

              {/* Employee rows */}
              {filter !== "Open" &&
                visibleEmployees.map((employee) => {
                  const employeeMinutes = weekShifts
                    .filter((shift) => shift.employeeId === employee.id)
                    .reduce(
                      (total, shift) => total + getWorkingMinutes(shift),
                      0,
                    );

                  return (
                    <tr key={employee.id}>
                      <th
                        scope="row"
                        className="sticky left-0 z-10 border-b border-r border-border bg-card p-4 align-top"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {getInitials(employee.name)}
                          </div>

                          <div className="min-w-0">
                            <p
                              title={employee.name}
                              className="truncate text-sm font-semibold"
                            >
                              {employee.name}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs font-normal text-muted-foreground">
                              <Clock3 className="size-3" />

                              {formatMinutes(employeeMinutes)}
                            </p>
                          </div>
                        </div>
                      </th>

                      {weekDays.map((date) => renderCell(date, employee.id))}
                    </tr>
                  );
                })}

              {/* Empty employee state */}
              {employees.length === 0 && filter !== "Open" && (
                <tr>
                  <td colSpan={8}>
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <UsersRound className="size-8" strokeWidth={1.5} />
                      </div>

                      <h3 className="font-semibold">No employees added yet</h3>

                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        Add employees to begin assigning shifts and creating
                        your workforce schedule.
                      </p>

                      <Button
                        type="button"
                        onClick={openEmployeeForm}
                        disabled={employeeFormOpen || Boolean(editor)}
                        className="mt-5"
                      >
                        <UserPlus className="size-4" />
                        Add employee
                      </Button>
                    </div>
                  </td>
                </tr>
              )}

              {/* No matching employees */}
              {employees.length > 0 &&
                visibleEmployees.length === 0 &&
                filter !== "Open" && (
                  <tr>
                    <td
                      colSpan={8}
                      className="p-12 text-center text-sm text-muted-foreground"
                    >
                      No matching employees found.
                    </td>
                  </tr>
                )}

              {filter === "Open" && !showOpenRow && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-12 text-center text-sm text-muted-foreground"
                  >
                    Clear your employee search to view open shifts.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* =========================================
            CALENDAR LEGEND
        ========================================= */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-sm border border-primary/20 bg-primary/10" />

              <span className="text-xs text-muted-foreground">Draft</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="size-3 rounded-sm border border-success/20 bg-success-soft" />

              <span className="text-xs text-muted-foreground">Published</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="size-3 rounded-sm border border-warning/20 bg-warning-soft" />

              <span className="text-xs text-muted-foreground">Open shift</span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {weekShifts.length} shifts this week
          </p>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Frontend preview. Roster changes are temporary and publishing does not
        notify employees.
      </p>
    </div>
  );
}
