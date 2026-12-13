"use client";

import { useState } from "react";
import Link from "next/link";

import {
  UsersRound,
  UserCheck,
  UserMinus,
  UserPlus,
  ClipboardList,
  Search,
  Eye,
  Pencil,
  X,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useEmployees } from "./employee-store";

import { EMPLOYMENT_STATUSES, EMPLOYMENT_TYPES } from "./employee-types";

import {
  getEmployeeName,
  getEmployeeInitials,
  getStatusClass,
} from "./employee-utils";

const selectClass = "h-10 rounded-lg border border-input bg-card px-3 text-sm";

export default function EmployeeDirectory() {
  const employees = useEmployees();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [workplace, setWorkplace] = useState("");

  const workplaces = Array.from(
    new Set(employees.map((employee) => employee.workplace).filter(Boolean)),
  ).sort();

  const stats = [
    {
      label: "Total employees",
      value: employees.length,
      icon: UsersRound,
    },
    {
      label: "Active",
      value: employees.filter(
        (employee) => employee.employmentStatus === "Active",
      ).length,
      icon: UserCheck,
    },
    {
      label: "Onboarding",
      value: employees.filter(
        (employee) => employee.employmentStatus === "Onboarding",
      ).length,
      icon: ClipboardList,
    },
    {
      label: "Inactive / terminated",
      value: employees.filter((employee) =>
        ["Inactive", "Terminated"].includes(employee.employmentStatus),
      ).length,
      icon: UserMinus,
    },
  ];

  const filteredEmployees = employees
    .filter((employee) => {
      const query = search.trim().toLowerCase();

      const searchableText = [
        getEmployeeName(employee),
        employee.firstName,
        employee.middleName,
        employee.lastName,
        employee.employeeNumber,
        employee.workEmail,
        employee.jobTitle,
        employee.workplace,
        employee.department,
      ]
        .join(" ")
        .toLowerCase();

      return (
        searchableText.includes(query) &&
        (!status || employee.employmentStatus === status) &&
        (!employmentType || employee.employmentType === employmentType) &&
        (!workplace || employee.workplace === workplace)
      );
    })
    .sort((first, second) =>
      getEmployeeName(first).localeCompare(getEmployeeName(second)),
    );

  function clearFilters() {
    setSearch("");
    setStatus("");
    setEmploymentType("");
    setWorkplace("");
  }

  return (
    <div className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Employees
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage your workforce and employment records.
          </p>
        </div>

        <Link
          href="/admin/employees/new"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <UserPlus className="size-4" />
          Add employee
        </Link>
      </div>

      {/* Employee statistics */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="surface-card p-5">
              <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>

              <p className="text-sm text-muted-foreground">{item.label}</p>

              <p className="mt-2 text-3xl font-semibold tracking-tight">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Employee table */}

      <section className="surface-card min-w-0 overflow-hidden">
        {/* Search and filters */}

        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label="Search employees"
              placeholder="Search employees..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 pl-9"
            />
          </div>

          <select
            aria-label="Employment status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={selectClass}
          >
            <option value="">All statuses</option>

            {EMPLOYMENT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Employment type"
            value={employmentType}
            onChange={(event) => setEmploymentType(event.target.value)}
            className={selectClass}
          >
            <option value="">All employment types</option>

            {EMPLOYMENT_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Workplace"
            value={workplace}
            onChange={(event) => setWorkplace(event.target.value)}
            className={selectClass}
          >
            <option value="">All workplaces</option>

            {workplaces.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {(search || status || employmentType || workplace) && (
            <Button type="button" variant="ghost" onClick={clearFilters}>
              <X className="size-4" />
              Clear
            </Button>
          )}
        </div>

        {/* Employee table */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-4 font-medium">Employee</th>

                <th className="px-5 py-4 font-medium">Job title</th>

                <th className="px-5 py-4 font-medium">Workplace</th>

                <th className="px-5 py-4 font-medium">Employment</th>

                <th className="px-5 py-4 font-medium">Status</th>

                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.map((employee) => (
                <tr
                  key={employee.id}
                  className="border-t border-border transition-colors hover:bg-muted/20"
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/employees/${employee.id}`}
                      className="flex items-center gap-3"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {getEmployeeInitials(employee)}
                      </div>

                      <div>
                        <p className="font-medium hover:text-primary">
                          {getEmployeeName(employee)}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {employee.employeeNumber}
                        </p>
                      </div>
                    </Link>
                  </td>

                  <td className="px-5 py-4">{employee.jobTitle}</td>

                  <td className="px-5 py-4">
                    <p>{employee.workplace || "—"}</p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {employee.department}
                    </p>
                  </td>

                  <td className="px-5 py-4">{employee.employmentType}</td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${getStatusClass(
                        employee.employmentStatus,
                      )}`}
                    >
                      {employee.employmentStatus}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/employees/${employee.id}`}
                        aria-label={`View ${getEmployeeName(employee)}`}
                        title="View profile"
                        className="rounded-lg border border-border p-2 hover:bg-muted"
                      >
                        <Eye className="size-4" />
                      </Link>

                      <Link
                        href={`/admin/employees/${employee.id}/edit`}
                        aria-label={`Edit ${getEmployeeName(employee)}`}
                        title="Edit employee"
                        className="rounded-lg border border-border p-2 hover:bg-muted"
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty employee state */}

        {employees.length === 0 && (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UsersRound className="size-8" strokeWidth={1.5} />
            </div>

            <h2 className="font-semibold">No employees yet</h2>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Create your first employee profile to start managing your
              workforce.
            </p>

            <Link
              href="/admin/employees/new"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              <UserPlus className="size-4" />
              Add employee
            </Link>
          </div>
        )}

        {/* Search empty state */}

        {employees.length > 0 && filteredEmployees.length === 0 && (
          <div className="p-12 text-center">
            <Search className="mx-auto mb-3 size-7 text-muted-foreground" />

            <h2 className="font-medium">No matching employees</h2>

            <Button variant="outline" onClick={clearFilters} className="mt-4">
              Clear filters
            </Button>
          </div>
        )}

        {/* Table footer */}

        <div className="border-t border-border px-5 py-4 text-xs text-muted-foreground">
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>
      </section>
    </div>
  );
}
