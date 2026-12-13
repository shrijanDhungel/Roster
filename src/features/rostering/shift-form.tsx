"use client";

import { useState, type FormEvent } from "react";

import { CalendarPlus, Save, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RosterEmployee, ShiftFormData, ShiftStatus } from "./roster-types";
import { formatMinutes, getShiftDuration, isValidTime } from "./roster-utils";

type ShiftFormProps = {
  employees: RosterEmployee[];
  initialValues: ShiftFormData;
  editing: boolean;
  status?: ShiftStatus;
  onSave: (values: ShiftFormData) => string | null;
  onCancel: () => void;
  onDelete?: () => void;
};

export default function ShiftForm({
  employees,
  initialValues,
  editing,
  status,
  onSave,
  onCancel,
  onDelete,
}: ShiftFormProps) {
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState("");

  const duration =
    isValidTime(form.startTime) && isValidTime(form.endTime)
      ? getShiftDuration(form.startTime, form.endTime)
      : 0;

  const breakMinutes = Number(form.breakMinutes || 0);

  const workingMinutes =
    Number.isInteger(breakMinutes) && breakMinutes >= 0
      ? Math.max(0, duration - breakMinutes)
      : 0;

  const overnight =
    isValidTime(form.startTime) &&
    isValidTime(form.endTime) &&
    form.endTime < form.startTime;

  function updateField(field: keyof ShiftFormData, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = onSave(form);

    if (result) {
      setError(result);
    }
  }

  return (
    <section className="surface-card overflow-hidden">
      {/* Form header */}
      <div className="flex items-center justify-between gap-4 border-b border-border p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CalendarPlus className="size-5" />
          </div>

          <div>
            <h2 className="font-semibold">
              {editing ? "Edit shift" : "Add shift"}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Configure employee scheduling information.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          aria-label="Close shift form"
        >
          <X className="size-5" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-6">
        {status === "Published" && (
          <div className="mb-6 rounded-lg bg-warning-soft p-4 text-sm text-warning-text">
            Editing this shift will return it to draft status. You will need to
            publish the updated roster again.
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Employee */}
          <div className="space-y-2">
            <Label htmlFor="shiftEmployee">Employee</Label>

            <select
              id="shiftEmployee"
              value={form.employeeId}
              onChange={(event) =>
                updateField("employeeId", event.target.value)
              }
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="">Unassigned — open shift</option>

              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>

          {/* Shift date */}
          <div className="space-y-2">
            <Label htmlFor="shiftDate">
              Shift date
              <span className="text-destructive">*</span>
            </Label>

            <Input
              id="shiftDate"
              type="date"
              value={form.date}
              onChange={(event) => updateField("date", event.target.value)}
              required
              className="h-10"
            />
          </div>

          {/* Start time */}
          <div className="space-y-2">
            <Label htmlFor="shiftStart">
              Start time
              <span className="text-destructive">*</span>
            </Label>

            <Input
              id="shiftStart"
              type="time"
              value={form.startTime}
              onChange={(event) => updateField("startTime", event.target.value)}
              required
              className="h-10"
            />
          </div>

          {/* End time */}
          <div className="space-y-2">
            <Label htmlFor="shiftEnd">
              End time
              <span className="text-destructive">*</span>
            </Label>

            <Input
              id="shiftEnd"
              type="time"
              value={form.endTime}
              onChange={(event) => updateField("endTime", event.target.value)}
              required
              className="h-10"
            />

            {overnight && (
              <p className="text-xs font-medium text-primary">
                This shift ends on the following day.
              </p>
            )}
          </div>

          {/* Break duration */}
          <div className="space-y-2">
            <Label htmlFor="shiftBreak">Unpaid break (minutes)</Label>

            <Input
              id="shiftBreak"
              type="number"
              min={0}
              step={1}
              placeholder="Enter break duration"
              value={form.breakMinutes}
              onChange={(event) =>
                updateField("breakMinutes", event.target.value)
              }
              className="h-10"
            />

            <p className="text-xs text-muted-foreground">
              Leave empty if there is no unpaid break.
            </p>
          </div>

          {/* Workplace */}
          <div className="space-y-2">
            <Label htmlFor="shiftWorkplace">Workplace</Label>

            <Input
              id="shiftWorkplace"
              placeholder="Enter workplace"
              value={form.workplace}
              onChange={(event) => updateField("workplace", event.target.value)}
              maxLength={100}
              className="h-10"
            />
          </div>

          {/* Notes */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="shiftNotes">Shift notes</Label>

            <textarea
              id="shiftNotes"
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              placeholder="Enter any additional shift instructions..."
              rows={3}
              maxLength={500}
              className="w-full resize-y rounded-lg border border-input bg-card px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        {/* Validation error */}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg bg-danger-soft p-4 text-sm text-danger-text"
          >
            {error}
          </div>
        )}

        {/* Working hours */}
        <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
          <p className="text-sm text-muted-foreground">Planned working time</p>

          <p className="mt-2 text-2xl font-semibold tracking-tight">
            {formatMinutes(workingMinutes)}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Excludes unpaid break duration.
          </p>
        </div>

        {/* Form actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <div>
            {editing && status === "Draft" && onDelete && (
              <Button
                type="button"
                variant="ghost"
                onClick={onDelete}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-4" />
                Delete shift
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>

            <Button type="submit">
              <Save className="size-4" />

              {editing ? "Save changes" : "Create shift"}
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
