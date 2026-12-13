"use client";

import { useState, type FormEvent } from "react";

import {
  Building2,
  MapPin,
  Archive,
  Plus,
  Search,
  Pencil,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Workplace = {
  id: string;
  name: string;
  code: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  timezone: string;
  status: "Active" | "Inactive";
};

type WorkplaceForm = Omit<Workplace, "id">;

const initialWorkplaces: Workplace[] = [
  {
    id: "1",
    name: "Sydney workplace",
    code: "SYD-001",
    address: "",
    suburb: "Sydney",
    state: "NSW",
    postcode: "2000",
    timezone: "Australia/Sydney",
    status: "Active",
  },
  {
    id: "2",
    name: "Melbourne workplace",
    code: "MEL-001",
    address: "",
    suburb: "Melbourne",
    state: "VIC",
    postcode: "3000",
    timezone: "Australia/Melbourne",
    status: "Active",
  },
  {
    id: "3",
    name: "Brisbane workplace",
    code: "BNE-001",
    address: "",
    suburb: "Brisbane",
    state: "QLD",
    postcode: "4000",
    timezone: "Australia/Brisbane",
    status: "Active",
  },
  {
    id: "4",
    name: "Perth workplace",
    code: "PER-001",
    address: "",
    suburb: "Perth",
    state: "WA",
    postcode: "6000",
    timezone: "Australia/Perth",
    status: "Inactive",
  },
];

const emptyForm: WorkplaceForm = {
  name: "",
  code: "",
  address: "",
  suburb: "",
  state: "NSW",
  postcode: "",
  timezone: "Australia/Sydney",
  status: "Active",
};

const states = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"];

const timezones = [
  "Australia/Sydney",
  "Australia/Melbourne",
  "Australia/Brisbane",
  "Australia/Adelaide",
  "Australia/Perth",
  "Australia/Hobart",
  "Australia/Darwin",
  "Australia/Broken_Hill",
  "Australia/Lord_Howe",
  "Australia/Eucla",
];

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm";

export default function Workplaces() {
  const [workplaces, setWorkplaces] = useState(initialWorkplaces);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<WorkplaceForm>(emptyForm);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const activeCount = workplaces.filter(
    (workplace) => workplace.status === "Active",
  ).length;

  const filteredWorkplaces = workplaces.filter((workplace) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      workplace.name,
      workplace.code,
      workplace.suburb,
      workplace.state,
    ].some((value) => value.toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "All" || workplace.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function updateField<K extends keyof WorkplaceForm>(
    field: K,
    value: WorkplaceForm[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function openCreateForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function openEditForm(workplace: Workplace) {
    setEditingId(workplace.id);

    setForm({
      name: workplace.name,
      code: workplace.code,
      address: workplace.address,
      suburb: workplace.suburb,
      state: workplace.state,
      postcode: workplace.postcode,
      timezone: workplace.timezone,
      status: workplace.status,
    });

    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const suburb = form.suburb.trim();

    if (!name || !code || !suburb) {
      setError("Workplace name, code and suburb are required.");
      return;
    }

    const codeExists = workplaces.some(
      (workplace) =>
        workplace.code.toUpperCase() === code && workplace.id !== editingId,
    );

    if (codeExists) {
      setError("This workplace code already exists.");
      return;
    }

    const workplaceData = {
      ...form,
      name,
      code,
      suburb,
      address: form.address.trim(),
    };

    if (editingId) {
      setWorkplaces((previous) =>
        previous.map((workplace) =>
          workplace.id === editingId
            ? { ...workplaceData, id: editingId }
            : workplace,
        ),
      );

      setMessage("Workplace updated in the preview.");
    } else {
      const newWorkplace = {
        ...workplaceData,
        id: crypto.randomUUID(),
      };

      setWorkplaces((previous) => [...previous, newWorkplace]);

      setMessage("Workplace added to the preview.");
    }

    closeForm();
  }

  const statistics = [
    {
      title: "Total workplaces",
      value: workplaces.length,
      icon: Building2,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Active workplaces",
      value: activeCount,
      icon: MapPin,
      color: "bg-success-soft text-success-text",
    },
    {
      title: "Inactive workplaces",
      value: workplaces.length - activeCount,
      icon: Archive,
      color: "bg-muted text-muted-foreground",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Workplaces</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your organisation&apos;s work locations.
          </p>
        </div>

        <Button type="button" onClick={openCreateForm} disabled={formOpen}>
          <Plus className="size-4" />
          Add workplace
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <div key={statistic.title} className="surface-card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {statistic.title}
                </p>

                <div className={`rounded-xl p-3 ${statistic.color}`}>
                  <Icon className="size-5" />
                </div>
              </div>

              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {statistic.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Feedback */}
      {message && (
        <div
          role="status"
          className="rounded-lg bg-success-soft p-4 text-sm text-success-text"
        >
          {message}
        </div>
      )}

      {/* Create and edit form */}
      {formOpen && (
        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h3 className="font-semibold">
                {editingId ? "Edit workplace" : "Add workplace"}
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Configure workplace information.
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={closeForm}
              aria-label="Close workplace form"
            >
              <X className="size-5" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="workplaceName">Workplace name</Label>

                <Input
                  id="workplaceName"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Sydney Head Office"
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplaceCode">Workplace code</Label>

                <Input
                  id="workplaceCode"
                  value={form.code}
                  onChange={(event) =>
                    updateField("code", event.target.value.toUpperCase())
                  }
                  placeholder="e.g. SYD-002"
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="workplaceAddress">Street address</Label>

                <Input
                  id="workplaceAddress"
                  value={form.address}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  placeholder="Enter workplace address"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplaceSuburb">Suburb / City</Label>

                <Input
                  id="workplaceSuburb"
                  value={form.suburb}
                  onChange={(event) =>
                    updateField("suburb", event.target.value)
                  }
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplaceState">State / Territory</Label>

                <select
                  id="workplaceState"
                  className={selectClass}
                  value={form.state}
                  onChange={(event) => updateField("state", event.target.value)}
                >
                  {states.map((state) => (
                    <option key={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplacePostcode">Postcode</Label>

                <Input
                  id="workplacePostcode"
                  value={form.postcode}
                  inputMode="numeric"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  onChange={(event) =>
                    updateField(
                      "postcode",
                      event.target.value.replace(/\D/g, ""),
                    )
                  }
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplaceTimezone">Time zone</Label>

                <select
                  id="workplaceTimezone"
                  className={selectClass}
                  value={form.timezone}
                  onChange={(event) =>
                    updateField("timezone", event.target.value)
                  }
                >
                  {timezones.map((timezone) => (
                    <option key={timezone}>{timezone}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplaceStatus">Status</Label>

                <select
                  id="workplaceStatus"
                  className={selectClass}
                  value={form.status}
                  onChange={(event) =>
                    updateField(
                      "status",
                      event.target.value as Workplace["status"],
                    )
                  }
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-lg bg-danger-soft p-3 text-sm text-danger-text"
              >
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-border pt-6">
              <Button type="button" variant="outline" onClick={closeForm}>
                Cancel
              </Button>

              <Button type="submit">
                {editingId ? "Save changes" : "Create workplace"}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Workplace table */}
      <section className="surface-card overflow-hidden">
        {/* Search and filters */}
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              aria-label="Search workplaces"
              placeholder="Search workplaces..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 pl-10"
            />
          </div>

          <select
            aria-label="Filter by workplace status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={`${selectClass} sm:w-44`}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs font-medium text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-4">
                  Workplace
                </th>

                <th scope="col" className="px-5 py-4">
                  Location
                </th>

                <th scope="col" className="px-5 py-4">
                  Time zone
                </th>

                <th scope="col" className="px-5 py-4">
                  Status
                </th>

                <th scope="col" className="px-5 py-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {filteredWorkplaces.map((workplace) => (
                <tr
                  key={workplace.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <MapPin className="size-5" />
                      </div>

                      <div>
                        <p className="font-medium">{workplace.name}</p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {workplace.code}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    {workplace.suburb}, {workplace.state}
                  </td>

                  <td className="px-5 py-4 text-xs text-muted-foreground">
                    {workplace.timezone}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={
                        workplace.status === "Active"
                          ? "status-success"
                          : "rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                      }
                    >
                      {workplace.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={formOpen}
                      onClick={() => openEditForm(workplace)}
                      aria-label={`Edit ${workplace.name}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}

              {filteredWorkplaces.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-14 text-center text-muted-foreground"
                  >
                    <Building2 className="mx-auto mb-3 size-8 opacity-50" />

                    <p className="font-medium">No workplaces found</p>

                    <p className="mt-1 text-xs">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div className="border-t border-border px-5 py-4 text-xs text-muted-foreground">
          Showing {filteredWorkplaces.length} of {workplaces.length} workplaces
        </div>
      </section>
    </div>
  );
}
