"use client";

import { useState, type FormEvent } from "react";

import {
  Network,
  CheckCircle2,
  Archive,
  Plus,
  Search,
  Pencil,
  X,
  Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Department types
type DepartmentStatus = "Active" | "Inactive";

type Department = {
  id: string;
  name: string;
  code: string;
  description: string;
  status: DepartmentStatus;
};

type DepartmentForm = {
  name: string;
  code: string;
  description: string;
  status: DepartmentStatus | "";
};

// Empty initial form
const emptyForm: DepartmentForm = {
  name: "",
  code: "",
  description: "",
  status: "",
};

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground invalid:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function Departments() {
  // Department records
  const [departments, setDepartments] = useState<Department[]>([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DepartmentForm>(emptyForm);

  // Feedback
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Department statistics
  const activeCount = departments.filter(
    (department) => department.status === "Active",
  ).length;

  const inactiveCount = departments.filter(
    (department) => department.status === "Inactive",
  ).length;

  // Filter departments
  const filteredDepartments = departments.filter((department) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      department.name,
      department.code,
      department.description,
    ].some((value) => value.toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "All" || department.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Update form fields
  function updateField<K extends keyof DepartmentForm>(
    field: K,
    value: DepartmentForm[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  // Open create form
  function openCreateForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  // Open edit form
  function openEditForm(department: Department) {
    setEditingId(department.id);

    setForm({
      name: department.name,
      code: department.code,
      description: department.description,
      status: department.status,
    });

    setError("");
    setMessage("");
    setFormOpen(true);
  }

  // Close form
  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  }

  // Reset filters
  function clearFilters() {
    setSearch("");
    setStatusFilter("All");
  }

  // Create or update department
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const description = form.description.trim();
    const status = form.status;

    // Required field validation
    if (!name || !code || !status) {
      setError("Department name, code and status are required.");
      return;
    }

    // Duplicate department code
    const duplicateCode = departments.some(
      (department) =>
        department.code.toUpperCase() === code && department.id !== editingId,
    );

    if (duplicateCode) {
      setError("A department with this code already exists.");
      return;
    }

    // Duplicate department name
    const duplicateName = departments.some(
      (department) =>
        department.name.toLowerCase() === name.toLowerCase() &&
        department.id !== editingId,
    );

    if (duplicateName) {
      setError("A department with this name already exists.");
      return;
    }

    const departmentData: Omit<Department, "id"> = {
      name,
      code,
      description,
      status,
    };

    if (editingId) {
      // Update department
      setDepartments((previous) =>
        previous.map((department) =>
          department.id === editingId
            ? {
                ...departmentData,
                id: editingId,
              }
            : department,
        ),
      );

      setMessage("Department updated");
    } else {
      // Create department
      const newDepartment: Department = {
        ...departmentData,
        id: crypto.randomUUID(),
      };

      setDepartments((previous) => [...previous, newDepartment]);

      setMessage("Department created");
    }

    clearFilters();
    closeForm();
  }

  // Statistics configuration
  const statistics = [
    {
      title: "Total departments",
      value: departments.length,
      icon: Network,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Active departments",
      value: activeCount,
      icon: CheckCircle2,
      color: "bg-success-soft text-success-text",
    },
    {
      title: "Inactive departments",
      value: inactiveCount,
      icon: Archive,
      color: "bg-muted text-muted-foreground",
    },
  ];

  return (
    <div className="space-y-6">
      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Departments</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your organisational departments.
          </p>
        </div>

        <Button
          className="h-10"
          type="button"
          onClick={openCreateForm}
          disabled={formOpen}
        >
          <Plus className="size-4" />
          Add department
        </Button>
      </div>

      {/* =========================================
          DEPARTMENT STATISTICS
      ========================================= */}

      <div className="grid gap-4 sm:grid-cols-3">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <div key={statistic.title} className="surface-card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                  {statistic.title}
                </p>

                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${statistic.color}`}
                >
                  <Icon className="size-5" strokeWidth={1.8} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-semibold tracking-tight">
                {statistic.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* =========================================
          SUCCESS MESSAGE
      ========================================= */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-success/20 bg-success-soft p-4 text-sm text-success-text"
        >
          <CheckCircle2 className="size-5 shrink-0" />

          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
            className="ml-auto rounded-md p-1 hover:bg-success/10"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* =========================================
          CREATE AND EDIT DEPARTMENT
      ========================================= */}

      {formOpen && (
        <section className="surface-card overflow-hidden">
          {/* Form header */}
          <div className="flex items-center justify-between gap-4 border-b border-border p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Network className="size-5" />
              </div>

              <div>
                <h3 className="font-semibold tracking-tight">
                  {editingId ? "Edit department" : "Add department"}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Configure department information.
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={closeForm}
              aria-label="Close department form"
            >
              <X className="size-5" />
            </Button>
          </div>

          {/* Department form */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Department name */}
              <div className="space-y-2">
                <Label htmlFor="departmentName">
                  Department name
                  <span className="text-destructive">*</span>
                </Label>

                <Input
                  id="departmentName"
                  placeholder="Enter department name"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  maxLength={100}
                  required
                  className="h-10"
                />
              </div>

              {/* Department code */}
              <div className="space-y-2">
                <Label htmlFor="departmentCode">
                  Department code
                  <span className="text-destructive">*</span>
                </Label>

                <Input
                  id="departmentCode"
                  placeholder="Enter department code"
                  value={form.code}
                  onChange={(event) =>
                    updateField("code", event.target.value.toUpperCase())
                  }
                  maxLength={30}
                  required
                  className="h-10"
                />

                <p className="text-xs text-muted-foreground">
                  A unique identifier for the department.
                </p>
              </div>

              {/* Department status */}
              <div className="space-y-2">
                <Label htmlFor="departmentStatus">
                  Status
                  <span className="text-destructive">*</span>
                </Label>

                <select
                  id="departmentStatus"
                  className={selectClass}
                  value={form.status}
                  onChange={(event) =>
                    updateField(
                      "status",
                      event.target.value as DepartmentForm["status"],
                    )
                  }
                  required
                >
                  <option value="" disabled>
                    Select status
                  </option>

                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Department description */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="departmentDescription">Description</Label>

                <textarea
                  id="departmentDescription"
                  placeholder="Describe the department's responsibilities..."
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  maxLength={500}
                  rows={4}
                  className="w-full resize-y rounded-lg border border-input bg-card px-3 py-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />

                <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>Optional department description.</span>

                  <span>{form.description.length}/500</span>
                </div>
              </div>
            </div>

            {/* Validation errors */}
            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-destructive/20 bg-danger-soft p-4 text-sm text-danger-text"
              >
                {error}
              </div>
            )}

            {/* Form actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <p className="text-xs text-muted-foreground">
                Fields marked with <span className="text-destructive">*</span>{" "}
                are required.
              </p>

              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" onClick={closeForm}>
                  Cancel
                </Button>

                <Button type="submit">
                  <Save className="size-4" />

                  {editingId ? "Save changes" : "Create department"}
                </Button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* =========================================
          DEPARTMENT TABLE
      ========================================= */}

      <section className="surface-card overflow-hidden">
        {/* Search and filters */}
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row">
          {/* Search */}
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label="Search departments"
              placeholder="Search departments..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 pl-10"
            />
          </div>

          {/* Status filter */}
          <select
            aria-label="Filter department status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={`${selectClass} sm:w-44`}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Clear filters */}
          {(search || statusFilter !== "All") && (
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              className="h-10"
            >
              <X className="size-4" />
              Clear filters
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            {/* Table header */}
            <thead className="border-b border-border bg-muted/50 text-xs font-medium text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-4">
                  Department
                </th>

                <th scope="col" className="px-5 py-4">
                  Code
                </th>

                <th scope="col" className="px-5 py-4">
                  Description
                </th>

                <th scope="col" className="px-5 py-4">
                  Status
                </th>

                <th scope="col" className="px-5 py-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            {/* Table body */}
            <tbody className="divide-y divide-border">
              {filteredDepartments.map((department) => (
                <tr
                  key={department.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  {/* Department name */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Network className="size-5" />
                      </div>

                      <p className="font-medium">{department.name}</p>
                    </div>
                  </td>

                  {/* Department code */}
                  <td className="px-5 py-4">
                    <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">
                      {department.code}
                    </span>
                  </td>

                  {/* Description */}
                  <td className="max-w-xs px-5 py-4">
                    <p
                      className="line-clamp-2 text-xs leading-relaxed text-muted-foreground"
                      title={department.description}
                    >
                      {department.description || "No description"}
                    </p>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={
                        department.status === "Active"
                          ? "status-success"
                          : "inline-flex rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                      }
                    >
                      {department.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={formOpen}
                      onClick={() => openEditForm(department)}
                      aria-label={`Edit ${department.name}`}
                      title="Edit department"
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}

              {/* Empty state */}
              {departments.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                      <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Network className="size-8" strokeWidth={1.5} />
                      </div>

                      <h3 className="font-semibold tracking-tight">
                        No departments yet
                      </h3>

                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        Create your first department to start organising your
                        workforce.
                      </p>

                      {!formOpen && (
                        <Button
                          type="button"
                          onClick={openCreateForm}
                          className="mt-5 h-10"
                        >
                          <Plus className="size-4" />
                          Add department
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {/* No matching results */}
              {departments.length > 0 && filteredDepartments.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                      <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                        <Search className="size-6" />
                      </div>

                      <h3 className="font-medium">No matching departments</h3>

                      <p className="mt-2 text-sm text-muted-foreground">
                        Try changing your search or status filter.
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={clearFilters}
                        className="mt-5"
                      >
                        Clear filters
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div className="border-t border-border px-5 py-4">
          <p className="text-xs text-muted-foreground">
            Showing {filteredDepartments.length} of {departments.length}{" "}
            departments
          </p>
        </div>
      </section>
    </div>
  );
}
