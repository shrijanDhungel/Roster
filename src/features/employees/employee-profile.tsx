"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Pencil,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  UsersRound,
  Layers,
  UserRound,
  Phone,
  Wallet,
  ShieldCheck,
} from "lucide-react";

import { useEmployees } from "./employee-store";

import {
  getEmployeeName,
  getEmployeeInitials,
  getStatusClass,
  formatEmployeeDate,
} from "./employee-utils";
import { employeeSteps } from "./employee-fields.";

const profileTabs = [
  {
    label: "Personal",
    icon: UserRound,
  },
  {
    label: "Contact",
    icon: Phone,
  },
  {
    label: "Employment",
    icon: BriefcaseBusiness,
  },
  {
    label: "Working arrangements",
    icon: Clock3,
  },
  {
    label: "Pay information",
    icon: Wallet,
  },
  {
    label: "Account",
    icon: ShieldCheck,
  },
];

type EmployeeProfileProps = {
  employeeId: string;
};

export default function EmployeeProfile({ employeeId }: EmployeeProfileProps) {
  const employees = useEmployees();

  const [activeTab, setActiveTab] = useState(0);

  const employee = employees.find((item) => item.id === employeeId);

  if (!employee) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold">Employee not found</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          The employee record is unavailable.
        </p>

        <Link
          href="/admin/employees"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to employees
        </Link>
      </div>
    );
  }

  const manager = employees.find((item) => item.id === employee.managerId);

  const summary = [
    {
      label: "Workplace",
      value: employee.workplace,
      icon: Building2,
    },
    {
      label: "Department",
      value: employee.department,
      icon: Layers,
    },
    {
      label: "Employment type",
      value: employee.employmentType,
      icon: BriefcaseBusiness,
    },
    {
      label: "Start date",
      value: formatEmployeeDate(employee.startDate),
      icon: CalendarDays,
    },
    {
      label: "Contracted hours",
      value: employee.contractedHours
        ? `${employee.contractedHours} hrs/week`
        : "",
      icon: Clock3,
    },
    {
      label: "Reporting manager",
      value: manager ? getEmployeeName(manager) : "",
      icon: UsersRound,
    },
  ];

  const currentSection = employeeSteps[activeTab];

  return (
    <div className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Back navigation */}

      <Link
        href="/admin/employees"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to employees
      </Link>

      {/* =====================================
          EMPLOYEE PROFILE HEADER
      ===================================== */}

      <section className="surface-card overflow-hidden">
        <div className="h-24 bg-brand" />

        <div className="px-5 pb-6 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              {/* Employee avatar */}

              <div className="-mt-10 flex size-24 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-blue-100 text-2xl font-semibold text-primary">
                {getEmployeeInitials(employee)}
              </div>

              <div className="pt-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {getEmployeeName(employee)}
                  </h1>

                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${getStatusClass(
                      employee.employmentStatus,
                    )}`}
                  >
                    {employee.employmentStatus}
                  </span>
                </div>

                <p className="mt-2 text-sm text-muted-foreground">
                  {employee.employeeNumber} · {employee.jobTitle}
                </p>
              </div>
            </div>

            <Link
              href={`/admin/employees/${employee.id}/edit`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <Pencil className="size-4" />
              Edit profile
            </Link>
          </div>

          {/* Employee summary */}

          <div className="mt-6 grid gap-5 border-t border-border pt-6 sm:grid-cols-2 xl:grid-cols-3">
            {summary.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {item.label}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium">
                      {item.value || "Not assigned"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================
          PROFILE INFORMATION TABS
      ===================================== */}

      <section className="surface-card min-w-0 overflow-hidden">
        <div
          role="group"
          aria-label="Employee information sections"
          className="overflow-x-auto border-b border-border"
        >
          <div className="flex min-w-max gap-5 px-5 sm:px-6">
            {profileTabs.map((tab, index) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={activeTab === index}
                  onClick={() => setActiveTab(index)}
                  className={`flex items-center gap-2 border-b-2 py-4 text-sm transition-colors ${
                    activeTab === index
                      ? "border-primary font-medium text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />

                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active information section */}

        <div className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{currentSection.title}</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {currentSection.description}
              </p>
            </div>

            <Link
              href={`/admin/employees/${employee.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              <Pencil className="size-3.5" />
              Edit information
            </Link>
          </div>

          {/* Profile fields */}

          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {currentSection.fields.map((field) => (
              <div
                key={field.name}
                className={`min-w-0 ${field.fullWidth ? "sm:col-span-2" : ""}`}
              >
                <dt className="text-xs font-medium text-muted-foreground">
                  {field.label}
                </dt>

                <dd className="mt-2 whitespace-pre-wrap break-words text-sm font-medium">
                  {field.name === "managerId"
                    ? manager
                      ? getEmployeeName(manager)
                      : "Not assigned"
                    : field.type === "date"
                      ? formatEmployeeDate(employee[field.name])
                      : employee[field.name] || "Not provided"}
                </dd>
              </div>
            ))}
          </dl>

          {/* Emergency contacts */}

          {activeTab === 1 && (
            <section className="space-y-4 border-t border-border pt-6">
              <h3 className="font-semibold">Emergency contacts</h3>

              {employee.emergencyContacts.length === 0 && (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No emergency contacts provided.
                </div>
              )}

              <div className="grid gap-4 lg:grid-cols-2">
                {employee.emergencyContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium">{contact.name}</p>

                      {contact.primary && (
                        <span className="rounded-md bg-primary/10 px-2 py-1 text-xs text-primary">
                          Primary
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {contact.relationship}
                    </p>

                    <dl className="mt-4 space-y-3 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Phone number
                        </dt>
                        <dd className="mt-1">{contact.phone}</dd>
                      </div>

                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Alternative phone
                        </dt>
                        <dd className="mt-1">
                          {contact.alternativePhone || "Not provided"}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-xs text-muted-foreground">Email</dt>
                        <dd className="mt-1 break-words">
                          {contact.email || "Not provided"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Account configuration */}

          {activeTab === 5 && (
            <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
              <p className="font-medium">Account access is not provisioned</p>

              <p className="mt-2 text-muted-foreground">
                Employee login access, invitations and permissions will be
                available after authentication and backend integration.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Record information */}

      <section className="surface-card p-5">
        <h3 className="mb-4 text-sm font-semibold">Record information</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Profile created</p>

            <p className="mt-1 text-sm">
              {formatEmployeeDate(employee.createdAt.slice(0, 10))}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Last updated</p>

            <p className="mt-1 text-sm">
              {formatEmployeeDate(employee.updatedAt.slice(0, 10))}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
