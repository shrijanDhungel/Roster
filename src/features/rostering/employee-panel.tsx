"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Draggable } from "@fullcalendar/interaction";

import {
  UsersRound,
  UserPlus,
  Search,
  GripVertical,
  Move,
  X,
  Check,
  ArrowUpRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { RosterEmployee } from "./roster-types";

type EmployeePanelProps = {
  employees: RosterEmployee[];
  selectedEmployeeId: string;
  disabled: boolean;
  onSelectEmployee: (id: string) => void;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function EmployeePanel({
  employees,
  selectedEmployeeId,
  disabled,
  onSelectEmployee,
}: EmployeePanelProps) {
  const router = useRouter();

  const employeeListRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState("");

  // Register draggable employees.
  useEffect(() => {
    const container = employeeListRef.current;

    if (!container) {
      return;
    }

    const draggable = new Draggable(container, {
      itemSelector: '[data-roster-employee="true"]',

      eventData: (element) => ({
        title: element.dataset.employeeName || "",
        duration: "01:00",
        create: false,
      }),
    });

    return () => {
      draggable.destroy();
    };
  }, []);

  // Search employees.
  const filteredEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  // Navigate to the employee creation page.
  function handleAddEmployee() {
    router.push("/admin/employees/new");
  }

  return (
    <aside className="surface-card min-w-0 overflow-hidden">
      {/* =========================================
          EMPLOYEE PANEL HEADER
      ========================================= */}

      <div className="flex items-center justify-between gap-3 border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UsersRound className="size-5" />
          </div>

          <div>
            <h2 className="text-sm font-semibold">Employees</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {employees.length} employees
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          onClick={handleAddEmployee}
          aria-label="Add employee"
          title="Create employee profile"
        >
          <UserPlus className="size-4" />
        </Button>
      </div>

      {/* =========================================
          SEARCH EMPLOYEES
      ========================================= */}

      <div className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            aria-label="Search employees"
            placeholder="Search employees..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 pl-9"
          />
        </div>
      </div>

      {/* =========================================
          SELECTED EMPLOYEE
      ========================================= */}

      {selectedEmployeeId && (
        <div className="mx-4 mb-3 flex items-center justify-between gap-2 rounded-lg bg-primary/5 p-3">
          <p className="text-xs text-primary">
            Employee selected. Choose a calendar date or use Add shift.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelectEmployee("")}
            aria-label="Clear employee selection"
            className="shrink-0 text-primary"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* =========================================
          DRAGGABLE EMPLOYEE LIST
      ========================================= */}

      <div
        ref={employeeListRef}
        className="max-h-[540px] space-y-2 overflow-y-auto px-4 pb-4"
      >
        {filteredEmployees.map((employee) => {
          const selected = selectedEmployeeId === employee.id;

          return (
            <button
              key={employee.id}
              type="button"
              disabled={disabled}
              data-roster-employee={disabled ? "false" : "true"}
              data-employee-id={employee.id}
              data-employee-name={employee.name}
              aria-pressed={selected}
              onClick={() => onSelectEmployee(selected ? "" : employee.id)}
              className={`flex w-full cursor-grab items-center gap-3 rounded-xl border p-3 text-left transition-colors active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50 ${
                selected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
              }`}
            >
              {/* Employee avatar */}
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(employee.name)}
              </div>

              {/* Employee information */}
              <div className="min-w-0 flex-1">
                <p
                  title={employee.name}
                  className="truncate text-sm font-medium"
                >
                  {employee.name}
                </p>
              </div>

              {/* Drag handle */}
              {selected ? (
                <Check className="size-4 shrink-0 text-primary" />
              ) : (
                <GripVertical className="size-4 shrink-0 text-muted-foreground" />
              )}
            </button>
          );
        })}

        {/* =========================================
            EMPTY EMPLOYEE STATE
        ========================================= */}

        {employees.length === 0 && (
          <div className="flex flex-col items-center py-10 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UsersRound className="size-7" strokeWidth={1.5} />
            </div>

            <h3 className="text-sm font-semibold">No employees yet</h3>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Create employee profiles before assigning shifts to your
              workforce.
            </p>

            <Button
              type="button"
              size="sm"
              disabled={disabled}
              onClick={handleAddEmployee}
              className="mt-5"
            >
              <UserPlus className="size-4" />
              Add employee
            </Button>
          </div>
        )}

        {/* =========================================
            SEARCH EMPTY STATE
        ========================================= */}

        {employees.length > 0 && filteredEmployees.length === 0 && (
          <div className="py-8 text-center">
            <Search className="mx-auto mb-3 size-6 text-muted-foreground" />

            <p className="text-xs text-muted-foreground">
              No matching employees.
            </p>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSearch("")}
              className="mt-2"
            >
              Clear search
            </Button>
          </div>
        )}
      </div>

      {/* =========================================
          DRAG AND DROP INSTRUCTIONS
      ========================================= */}

      {employees.length > 0 && (
        <div className="border-t border-border bg-muted/20 p-4">
          <div className="flex items-start gap-2">
            <Move className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Drag an employee onto the calendar, or select an employee and
              choose a date to create a shift.
            </p>
          </div>
        </div>
      )}

      {/* =========================================
          MANAGE EMPLOYEES LINK
      ========================================= */}

      <div className="border-t border-border p-4">
        {disabled ? (
          <span
            aria-disabled="true"
            className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground"
          >
            Manage employees
            <ArrowUpRight className="size-3.5" />
          </span>
        ) : (
          <Link
            href="/admin/employees"
            className="flex items-center justify-center gap-2 text-xs font-medium text-primary transition-colors hover:underline"
          >
            Manage employees
            <ArrowUpRight className="size-3.5" />
          </Link>
        )}
      </div>
    </aside>
  );
}
