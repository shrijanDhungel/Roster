"use client";

import { useEffect, useRef, useState } from "react";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

import type { DatesSetArg, EventInput } from "@fullcalendar/core";

import { Plus, Send, CheckCircle2, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useEmployees } from "@/features/employees/employee-store";
import { getEmployeeName } from "@/features/employees/employee-utils";

import EmployeePanel from "./employee-panel";
import ShiftForm from "./shift-form";

import type { RosterEmployee, Shift, ShiftFormData } from "./roster-types";

import {
  addDays,
  getShiftDuration,
  hasShiftConflict,
  isOvernight,
  isValidDate,
  isValidTime,
} from "./roster-utils";
import { useRosterShifts } from "./roster-store";

// =========================================
// TYPES
// =========================================

type Editor = {
  id: string | null;
  values: ShiftFormData;
};

type CalendarPeriod = {
  start: string;
  end: string;
  type: "week" | "month";
};

// =========================================
// CONSTANTS
// =========================================

const calendarPlugins = [dayGridPlugin, timeGridPlugin, interactionPlugin];

// =========================================
// HELPER FUNCTIONS
// =========================================

function toDateString(date: Date): string {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createEmptyForm(
  employeeId = "",
  date = "",
  startTime = "",
): ShiftFormData {
  return {
    employeeId,
    date,
    startTime,
    endTime: "",
    breakMinutes: "",
    workplace: "",
    notes: "",
  };
}

function getDroppedTime(dateStr: string, allDay: boolean): string {
  return allDay ? "" : dateStr.slice(11, 16);
}

// =========================================
// MAIN ROSTER COMPONENT
// =========================================

export default function Roster() {
  const calendarRef = useRef<FullCalendar>(null);

  const shiftFormRef = useRef<HTMLDivElement>(null);

  // =========================================
  // EMPLOYEE MANAGEMENT INTEGRATION
  // =========================================

  const employeeRecords = useEmployees();

  // All employee records for historical shifts.

  const employees: RosterEmployee[] = employeeRecords.map((employee) => ({
    id: employee.id,
    name: getEmployeeName(employee),
  }));

  // Only active employees are available
  // for new shift assignments.

  const schedulableEmployees: RosterEmployee[] = employeeRecords
    .filter((employee) => employee.employmentStatus === "Active")
    .map((employee) => ({
      id: employee.id,
      name: getEmployeeName(employee),
    }));

  useEffect(() => {
    console.log("Total employees:", employeeRecords.length);

    console.log(
      "Employment statuses:",
      employeeRecords.map((employee) => employee.employmentStatus),
    );

    console.log("Schedulable employees:", schedulableEmployees.length);
  }, [employeeRecords, schedulableEmployees]);

  // =========================================
  // SHARED SHIFT STATE
  // =========================================

  const [shifts, setShifts] = useRosterShifts();

  // =========================================
  // CALENDAR STATE
  // =========================================

  const [period, setPeriod] = useState<CalendarPeriod | null>(null);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");

  // =========================================
  // SHIFT EDITOR STATE
  // =========================================

  const [editor, setEditor] = useState<Editor | null>(null);

  const [notice, setNotice] = useState("");

  const editorOpen = Boolean(editor);

  const editingShift = shifts.find((shift) => shift.id === editor?.id);

  // Ensure the selected employee is still active.

  const activeSelectedEmployeeId = schedulableEmployees.some(
    (employee) => employee.id === selectedEmployeeId,
  )
    ? selectedEmployeeId
    : "";

  // Retain an inactive employee in the edit form
  // when viewing an existing assigned shift.
  // Saving requires reassignment or an open shift.

  const previousEmployee = employees.find(
    (employee) => employee.id === editingShift?.employeeId,
  );

  const formEmployees =
    previousEmployee &&
    !schedulableEmployees.some(
      (employee) => employee.id === previousEmployee.id,
    )
      ? [
          ...schedulableEmployees,
          {
            ...previousEmployee,
            name: `${previousEmployee.name} (Not active)`,
          },
        ]
      : schedulableEmployees;

  // =========================================
  // SCROLL TO SHIFT FORM
  // =========================================

  useEffect(() => {
    if (editor) {
      shiftFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [editor]);

  // =========================================
  // SELECTED CALENDAR PERIOD
  // =========================================

  const periodShifts = period
    ? shifts.filter(
        (shift) => shift.date >= period.start && shift.date < period.end,
      )
    : [];

  const draftCount = periodShifts.filter(
    (shift) => shift.status === "Draft",
  ).length;

  // =========================================
  // CALENDAR NAVIGATION
  // =========================================

  function handleDatesSet(info: DatesSetArg) {
    const nextPeriod: CalendarPeriod = {
      start: toDateString(info.view.currentStart),

      end: toDateString(info.view.currentEnd),

      type: info.view.type === "dayGridMonth" ? "month" : "week",
    };

    setPeriod((previous) => {
      if (
        previous?.start === nextPeriod.start &&
        previous?.end === nextPeriod.end &&
        previous?.type === nextPeriod.type
      ) {
        return previous;
      }

      return nextPeriod;
    });
  }

  // =========================================
  // SELECT EMPLOYEE
  // =========================================

  function handleSelectEmployee(id: string) {
    if (editorOpen) {
      return;
    }

    if (id && !schedulableEmployees.some((employee) => employee.id === id)) {
      return;
    }

    setSelectedEmployeeId(id);
  }

  // =========================================
  // CREATE SHIFT
  // =========================================

  function openCreateShift(employeeId = "", date = "", startTime = "") {
    if (editorOpen) {
      return;
    }

    if (
      employeeId &&
      !schedulableEmployees.some((employee) => employee.id === employeeId)
    ) {
      return;
    }

    setEditor({
      id: null,

      values: createEmptyForm(employeeId, date, startTime),
    });

    setNotice("");
  }

  // =========================================
  // EDIT SHIFT
  // =========================================

  function openEditShift(shift: Shift) {
    if (editorOpen) {
      return;
    }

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

  // =========================================
  // CLOSE SHIFT EDITOR
  // =========================================

  function closeEditor() {
    setEditor(null);
  }

  // =========================================
  // EMPLOYEE ELIGIBILITY VALIDATION
  // =========================================

  function validateEmployeeAssignment(
    employeeId: string | null,
    date: string,
    startTime: string,
    endTime: string,
  ): string | null {
    // Open shifts do not require an employee.

    if (!employeeId) {
      return null;
    }

    const employee = employeeRecords.find((item) => item.id === employeeId);

    if (!employee) {
      return "The selected employee does not exist.";
    }

    if (employee.employmentStatus !== "Active") {
      return "Only active employees can receive shifts.";
    }

    if (employee.startDate && date < employee.startDate) {
      return "The shift date is before the employee's employment start date.";
    }

    // Check whether work continues into the
    // following calendar day.

    const finalWorkingDate =
      endTime < startTime && endTime !== "00:00" ? addDays(date, 1) : date;

    if (employee.endDate && finalWorkingDate > employee.endDate) {
      return "The shift extends beyond the employee's employment end date.";
    }

    return null;
  }

  // =========================================
  // SAVE SHIFT
  // =========================================

  function handleSaveShift(values: ShiftFormData): string | null {
    if (!editor) {
      return "No shift editor is open.";
    }

    // Validate shift date.

    if (!isValidDate(values.date)) {
      return "Please select a valid shift date.";
    }

    // Validate shift times.

    if (!isValidTime(values.startTime) || !isValidTime(values.endTime)) {
      return "Please enter valid start and end times.";
    }

    // Calculate shift duration.

    const duration = getShiftDuration(values.startTime, values.endTime);

    if (duration <= 0) {
      return "Start time and end time cannot be identical.";
    }

    // Validate employee assignment.

    const assignmentError = validateEmployeeAssignment(
      values.employeeId || null,
      values.date,
      values.startTime,
      values.endTime,
    );

    if (assignmentError) {
      return assignmentError;
    }

    // Validate unpaid break.

    const breakMinutes = Number(values.breakMinutes || 0);

    if (!Number.isInteger(breakMinutes) || breakMinutes < 0) {
      return "Break duration must be a non-negative whole number.";
    }

    if (breakMinutes >= duration) {
      return "Break duration must be shorter than the shift.";
    }

    // Prepare the shift record.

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

    // Check overlapping employee shifts.

    if (hasShiftConflict(newShift, shifts)) {
      return "This employee already has an overlapping shift.";
    }

    // Update existing shift.

    if (editor.id) {
      setShifts((previous) =>
        previous.map((shift) => (shift.id === editor.id ? newShift : shift)),
      );

      setNotice("Shift updated and saved as draft.");
    } else {
      // Create a new shift.

      setShifts((previous) => [...previous, newShift]);

      setNotice("Shift created successfully.");
    }

    // Navigate to the scheduled date.

    calendarRef.current?.getApi().gotoDate(newShift.date);

    setSelectedEmployeeId("");

    closeEditor();

    return null;
  }

  // =========================================
  // DELETE SHIFT
  // =========================================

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

    closeEditor();

    setNotice("Draft shift deleted.");
  }

  // =========================================
  // PUBLISH ROSTER
  // =========================================

  function handlePublishRoster() {
    if (!period || draftCount === 0 || editorOpen) {
      return;
    }

    // Revalidate employee eligibility before
    // publishing any draft shifts.

    const draftShifts = periodShifts.filter(
      (shift) => shift.status === "Draft",
    );

    for (const shift of draftShifts) {
      const error = validateEmployeeAssignment(
        shift.employeeId,
        shift.date,
        shift.startTime,
        shift.endTime,
      );

      if (error) {
        const employee = employees.find((item) => item.id === shift.employeeId);

        setNotice(
          `Unable to publish ${
            employee?.name || "employee"
          }'s shift on ${shift.date}. ${error}`,
        );

        return;
      }
    }

    const confirmed = window.confirm(
      `Publish ${draftCount} draft shift(s) for the selected ${period.type}?`,
    );

    if (!confirmed) {
      return;
    }

    setShifts((previous) =>
      previous.map((shift) =>
        shift.date >= period.start &&
        shift.date < period.end &&
        shift.status === "Draft"
          ? {
              ...shift,
              status: "Published",
            }
          : shift,
      ),
    );

    setNotice(`${draftCount} shift(s) published in the frontend preview.`);
  }

  // =========================================
  // CONVERT SHIFTS INTO CALENDAR EVENTS
  // =========================================

  const calendarEvents: EventInput[] = shifts.map((shift) => {
    const employee = employees.find(
      (employee) => employee.id === shift.employeeId,
    );

    const employeeName = shift.employeeId
      ? employee?.name || "Unknown employee"
      : "Open shift";

    // Handle overnight shifts.

    const endDate = isOvernight(shift) ? addDays(shift.date, 1) : shift.date;

    // Draft colours.

    let backgroundColor = "#DBEAFE";
    let borderColor = "#93C5FD";
    let textColor = "#1D4ED8";

    // Published colours.

    if (shift.status === "Published") {
      backgroundColor = "#DCFCE7";
      borderColor = "#86EFAC";
      textColor = "#166534";
    }

    // Open shift colours.

    if (!shift.employeeId) {
      backgroundColor = "#FEF3C7";
      borderColor = "#FCD34D";
      textColor = "#92400E";
    }

    return {
      id: shift.id,

      title: employeeName,

      start: `${shift.date}T${shift.startTime}:00`,

      end: `${endDate}T${shift.endTime}:00`,

      allDay: false,

      backgroundColor,

      borderColor,

      textColor,

      extendedProps: {
        employeeId: shift.employeeId,
        workplace: shift.workplace,
        status: shift.status,
        notes: shift.notes,
        breakMinutes: shift.breakMinutes,
      },
    };
  });

  // =========================================
  // MAIN INTERFACE
  // =========================================

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Rostering
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage and schedule your workforce.
          </p>
        </div>

        {/* Header actions */}

        <div className="flex flex-wrap items-center gap-2">
          {/* Add shift */}

          <Button
            type="button"
            variant="outline"
            disabled={editorOpen}
            onClick={() => openCreateShift(activeSelectedEmployeeId)}
          >
            <Plus className="size-4" />
            Add shift
          </Button>

          {/* Publish roster */}

          <Button
            type="button"
            disabled={editorOpen || !period || draftCount === 0}
            onClick={handlePublishRoster}
          >
            <Send className="size-4" />
            Publish roster
            {draftCount > 0 && (
              <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-xs">
                {draftCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* =========================================
          FEEDBACK MESSAGE
      ========================================= */}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm"
        >
          {!notice.startsWith("Unable") && (
            <CheckCircle2 className="size-5 shrink-0 text-primary" />
          )}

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
          SHIFT CREATION AND EDITING
      ========================================= */}

      {editor && (
        <div ref={shiftFormRef}>
          <ShiftForm
            key={editor.id || "new-shift"}
            employees={formEmployees}
            initialValues={editor.values}
            editing={Boolean(editor.id)}
            status={editingShift?.status}
            onSave={handleSaveShift}
            onCancel={closeEditor}
            onDelete={handleDeleteShift}
          />
        </div>
      )}

      {/* =========================================
          CALENDAR AND EMPLOYEE PANEL
      ========================================= */}

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
        {/* =========================================
            FULLCALENDAR
        ========================================= */}

        <section className="surface-card order-2 min-w-0 overflow-hidden xl:order-1">
          <div className="roasterly-calendar overflow-x-auto p-3 sm:p-5">
            <div
              className={
                period?.type === "week" ? "min-w-[600px]" : "min-w-[420px]"
              }
            >
              <FullCalendar
                ref={calendarRef}
                // =================================
                // CALENDAR PLUGINS
                // =================================

                plugins={calendarPlugins}
                initialView="dayGridMonth"
                locale="en-au"
                firstDay={1}
                timeZone="local"
                // =================================
                // CALENDAR TOOLBAR
                // =================================

                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "timeGridWeek,dayGridMonth",
                }}
                buttonText={{
                  today: "Today",
                  week: "Week",
                  month: "Month",
                }}
                // =================================
                // CALENDAR LAYOUT
                // =================================

                height={680}
                expandRows={true}
                handleWindowResize={true}
                fixedWeekCount={false}
                showNonCurrentDates={false}
                // =================================
                // WEEKLY TIME GRID
                // =================================

                allDaySlot={false}
                slotDuration="00:30:00"
                slotLabelInterval="01:00"
                slotMinTime="00:00:00"
                slotMaxTime="24:00:00"
                scrollTime="08:00:00"
                nowIndicator={true}
                // =================================
                // TIME FORMATTING
                // =================================

                slotLabelFormat={{
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }}
                eventTimeFormat={{
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }}
                // =================================
                // CALENDAR EVENTS
                // =================================

                events={calendarEvents}
                eventDisplay="block"
                dayMaxEvents={3}
                nextDayThreshold="00:00:00"
                // =================================
                // EXTERNAL DRAG AND DROP
                // =================================

                droppable={!editorOpen}
                dropAccept={'[data-roster-employee="true"]'}
                editable={false}
                selectable={false}
                // =================================
                // CALENDAR PERIOD CHANGE
                // =================================

                datesSet={handleDatesSet}
                // =================================
                // CLICK CALENDAR DATE
                // =================================

                dateClick={(info) => {
                  if (editorOpen) {
                    return;
                  }

                  openCreateShift(
                    activeSelectedEmployeeId,

                    info.dateStr.slice(0, 10),

                    getDroppedTime(info.dateStr, info.allDay),
                  );
                }}
                // =================================
                // DROP EMPLOYEE INTO CALENDAR
                // =================================

                drop={(info) => {
                  if (editorOpen) {
                    return;
                  }

                  const employeeId = info.draggedEl.dataset.employeeId;

                  if (!employeeId) {
                    return;
                  }

                  const employeeExists = schedulableEmployees.some(
                    (employee) => employee.id === employeeId,
                  );

                  if (!employeeExists) {
                    return;
                  }

                  const date = info.dateStr.slice(0, 10);

                  const startTime = getDroppedTime(info.dateStr, info.allDay);

                  openCreateShift(employeeId, date, startTime);
                }}
                // =================================
                // CLICK EXISTING SHIFT
                // =================================

                eventClick={(info) => {
                  if (editorOpen) {
                    return;
                  }

                  const shift = shifts.find(
                    (shift) => shift.id === info.event.id,
                  );

                  if (shift) {
                    openEditShift(shift);
                  }
                }}
                // =================================
                // EVENT HOVER INFORMATION
                // =================================

                eventDidMount={(info) => {
                  const status = info.event.extendedProps.status;

                  const workplace = info.event.extendedProps.workplace;

                  info.el.title = [info.event.title, status, workplace]
                    .filter(Boolean)
                    .join(" · ");
                }}
              />
            </div>
          </div>

          {/* =========================================
              CALENDAR FOOTER
          ========================================= */}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-4 sm:px-5">
            {/* Calendar legend */}

            <div className="flex flex-wrap items-center gap-4">
              {/* Draft shift */}

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-blue-300 bg-blue-100" />

                <span className="text-xs text-muted-foreground">Draft</span>
              </div>

              {/* Published shift */}

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-green-300 bg-green-100" />

                <span className="text-xs text-muted-foreground">Published</span>
              </div>

              {/* Open shift */}

              <div className="flex items-center gap-2">
                <span className="size-3 rounded-sm border border-amber-300 bg-amber-100" />

                <span className="text-xs text-muted-foreground">
                  Open shift
                </span>
              </div>
            </div>

            {/* Period summary */}

            <p className="text-xs text-muted-foreground">
              {periodShifts.length} shifts
              {" · "}
              {draftCount} drafts
            </p>
          </div>
        </section>

        {/* =========================================
            EMPLOYEE PANEL
        ========================================= */}

        <div className="order-1 min-w-0 xl:order-2">
          <EmployeePanel
            employees={schedulableEmployees}
            selectedEmployeeId={activeSelectedEmployeeId}
            disabled={editorOpen}
            onSelectEmployee={handleSelectEmployee}
          />
        </div>
      </div>

      {/* Frontend preview information */}

      <p className="text-xs text-muted-foreground">
        Frontend preview. Roster changes are temporary and publishing does not
        notify employees.
      </p>
    </div>
  );
}
