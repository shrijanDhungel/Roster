"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  createEmptyEmployee,
  createEmergencyContact,
  type Employee,
  type EmployeeErrors,
  type EmployeeFieldKey,
  type EmployeeFormData,
  type EmergencyContact,
} from "./employee-types";

import {
  getEmployeeName,
  formatEmployeeDate,
  validateEmployee,
} from "./employee-utils";

import { saveEmployee, useEmployees } from "./employee-store";
import { EmployeeField, employeeSteps } from "./employee-fields.";

type EmployeeFormProps = {
  employeeId?: string;
};

const controlClass =
  "min-h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

const steps = [...employeeSteps.map((step) => step.title), "Review and save"];

// =========================================
// FORM WRAPPER
// =========================================

export default function EmployeeForm({ employeeId }: EmployeeFormProps) {
  const employees = useEmployees();

  const employee = employees.find((item) => item.id === employeeId);

  if (employeeId && !employee) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold">Employee not found</h1>

        <Link
          href="/admin/employees"
          className="mt-4 inline-block text-sm text-primary"
        >
          Back to employees
        </Link>
      </div>
    );
  }

  return (
    <EmployeeEditor
      key={employeeId || "new"}
      employee={employee}
      employees={employees}
    />
  );
}

// =========================================
// MAIN EMPLOYEE EDITOR
// =========================================

function EmployeeEditor({
  employee,
  employees,
}: {
  employee?: Employee;
  employees: Employee[];
}) {
  const router = useRouter();

  const [values, setValues] = useState<EmployeeFormData>(() =>
    employee
      ? {
          ...employee,
          emergencyContacts: employee.emergencyContacts.map((contact) => ({
            ...contact,
          })),
        }
      : createEmptyEmployee(),
  );

  const [step, setStep] = useState(0);

  const [errors, setErrors] = useState<EmployeeErrors>({});

  const editing = Boolean(employee);

  const isReview = step === employeeSteps.length;

  const cancelHref = employee
    ? `/admin/employees/${employee.id}`
    : "/admin/employees";

  const managers = employees.filter(
    (item) =>
      item.id !== employee?.id &&
      item.employmentStatus === "Active" &&
      item.role === "Manager",
  );

  // Update a single employee field.

  function updateField(name: EmployeeFieldKey, value: string) {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  // Emergency contact management.

  function addContact() {
    const contact = createEmergencyContact(
      values.emergencyContacts.length === 0,
    );

    setValues((previous) => ({
      ...previous,
      emergencyContacts: [...previous.emergencyContacts, contact],
    }));
  }

  function updateContact(
    id: string,
    field: keyof Omit<EmergencyContact, "id" | "primary">,
    value: string,
  ) {
    setValues((previous) => ({
      ...previous,
      emergencyContacts: previous.emergencyContacts.map((contact) =>
        contact.id === id ? { ...contact, [field]: value } : contact,
      ),
    }));

    setErrors((previous) => {
      const next = { ...previous };
      delete next.emergencyContacts;
      return next;
    });
  }

  function removeContact(id: string) {
    setValues((previous) => {
      const contacts = previous.emergencyContacts.filter(
        (contact) => contact.id !== id,
      );

      const hasPrimary = contacts.some((contact) => contact.primary);

      return {
        ...previous,
        emergencyContacts: contacts.map((contact, index) => ({
          ...contact,
          primary: hasPrimary ? contact.primary : index === 0,
        })),
      };
    });
  }

  function setPrimaryContact(id: string) {
    setValues((previous) => ({
      ...previous,
      emergencyContacts: previous.emergencyContacts.map((contact) => ({
        ...contact,
        primary: contact.id === id,
      })),
    }));
  }

  // Validate the current stage.

  function getCurrentStepErrors() {
    const allErrors = validateEmployee(values, employees, employee?.id);

    const currentFields =
      employeeSteps[step]?.fields.map((field) => field.name as string) || [];

    if (employeeSteps[step]?.emergencyContacts) {
      currentFields.push("emergencyContacts");
    }

    return Object.fromEntries(
      Object.entries(allErrors).filter(([key]) => currentFields.includes(key)),
    );
  }

  function findErrorStep(nextErrors: EmployeeErrors) {
    return employeeSteps.findIndex(
      (section) =>
        section.fields.some((field) => nextErrors[field.name]) ||
        (section.emergencyContacts && nextErrors.emergencyContacts),
    );
  }

  function continueToNextStep() {
    const currentErrors = getCurrentStepErrors();

    setErrors(currentErrors);

    if (Object.keys(currentErrors).length > 0) {
      return;
    }

    setStep((previous) => previous + 1);
  }

  // Save employee record.

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isReview) {
      continueToNextStep();
      return;
    }

    const result = saveEmployee(values, employee?.id);

    if (!result.success) {
      setErrors(result.errors);

      const errorStep = findErrorStep(result.errors);

      if (errorStep >= 0) {
        setStep(errorStep);
      }

      return;
    }

    router.push(`/admin/employees/${result.id}`);
  }

  // Generate employee form controls.

  function renderField(field: EmployeeField) {
    const id = `employee-${field.name}`;
    const error = errors[field.name];

    return (
      <div
        key={field.name}
        className={`space-y-2 ${field.fullWidth ? "md:col-span-2" : ""}`}
      >
        <Label htmlFor={id}>
          {field.label}

          {field.required && <span className="text-destructive"> *</span>}
        </Label>

        {field.name === "managerId" ? (
          <select
            id={id}
            value={values.managerId}
            onChange={(event) => updateField("managerId", event.target.value)}
            className={controlClass}
            aria-invalid={Boolean(error)}
          >
            <option value="">Select reporting manager</option>

            {values.managerId &&
              !managers.some((manager) => manager.id === values.managerId) && (
                <option value={values.managerId}>
                  {employees.find((item) => item.id === values.managerId)
                    ? "Previously assigned manager"
                    : "Unavailable manager"}
                </option>
              )}

            {managers.map((manager) => (
              <option key={manager.id} value={manager.id}>
                {getEmployeeName(manager)}
              </option>
            ))}
          </select>
        ) : field.type === "select" ? (
          <select
            id={id}
            required={field.required}
            value={values[field.name]}
            onChange={(event) => updateField(field.name, event.target.value)}
            className={controlClass}
            aria-invalid={Boolean(error)}
          >
            <option value="">Select {field.label.toLowerCase()}</option>

            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : field.type === "textarea" ? (
          <textarea
            id={id}
            rows={4}
            value={values[field.name]}
            placeholder={field.placeholder}
            onChange={(event) => updateField(field.name, event.target.value)}
            className={controlClass}
            aria-invalid={Boolean(error)}
          />
        ) : (
          <Input
            id={id}
            type={field.type || "text"}
            value={values[field.name]}
            placeholder={field.placeholder}
            required={field.required}
            min={field.min}
            max={field.max}
            step={field.step}
            aria-invalid={Boolean(error)}
            onChange={(event) => updateField(field.name, event.target.value)}
            className="h-10"
          />
        )}

        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  // =========================================
  // FORM INTERFACE
  // =========================================

  return (
    <div className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}

      <div>
        <Link
          href={cancelHref}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {editing ? "Back to profile" : "Back to employees"}
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {editing ? "Edit employee" : "Create employee"}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {editing
            ? "Update employee information and working arrangements."
            : "Create a complete employee profile for your organisation."}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Progress navigation */}

        <aside className="surface-card p-4">
          <div className="mb-5 border-b border-border pb-4">
            <p className="text-sm font-semibold">Profile setup</p>

            <p className="mt-1 text-xs text-muted-foreground">
              Step {step + 1} of {steps.length}
            </p>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${((step + 1) / steps.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            {steps.map((title, index) => (
              <button
                key={title}
                type="button"
                disabled={index > step}
                onClick={() => {
                  setStep(index);
                  setErrors({});
                }}
                aria-current={index === step ? "step" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg p-3 text-left text-xs ${
                  index === step
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground"
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                    index <= step
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {index < step ? <Check className="size-4" /> : index + 1}
                </span>

                {title}
              </button>
            ))}
          </div>
        </aside>

        {/* Form card */}

        <form
          noValidate
          onSubmit={handleSubmit}
          className="surface-card min-w-0 overflow-hidden"
        >
          <div className="border-b border-border p-5 sm:p-6">
            <h2 className="text-lg font-semibold">{steps[step]}</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {isReview
                ? "Review all employee details before saving."
                : employeeSteps[step].description}
            </p>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            {Object.keys(errors).length > 0 && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="size-4 shrink-0" />

                {errors.form || "Please correct the highlighted fields."}
              </div>
            )}

            {/* Current step fields */}

            {!isReview && (
              <div className="grid gap-5 md:grid-cols-2">
                {employeeSteps[step].fields.map(renderField)}
              </div>
            )}

            {/* Emergency contacts */}

            {employeeSteps[step]?.emergencyContacts && (
              <section className="space-y-4 border-t border-border pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">Emergency contacts</h3>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Add people to contact in an emergency.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addContact}
                  >
                    <Plus className="size-4" />
                    Add contact
                  </Button>
                </div>

                {values.emergencyContacts.length === 0 && (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    No emergency contacts added.
                  </div>
                )}

                {values.emergencyContacts.map((contact, index) => (
                  <div
                    key={contact.id}
                    className="space-y-4 rounded-xl border border-border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">
                        Contact {index + 1}
                      </h4>

                      <Button
                        type="button"
                        variant="ghost"
                        aria-label={`Remove contact ${index + 1}`}
                        onClick={() => removeContact(contact.id)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      {(
                        [
                          ["name", "Full name", "text"],
                          ["relationship", "Relationship", "text"],
                          ["phone", "Phone number", "tel"],
                          ["alternativePhone", "Alternative phone", "tel"],
                          ["email", "Email address", "email"],
                        ] as const
                      ).map(([field, label, type]) => {
                        const id = `${contact.id}-${field}`;

                        return (
                          <div key={field} className="space-y-2">
                            <Label htmlFor={id}>{label}</Label>

                            <Input
                              id={id}
                              type={type}
                              value={contact[field]}
                              onChange={(event) =>
                                updateContact(
                                  contact.id,
                                  field,
                                  event.target.value,
                                )
                              }
                            />
                          </div>
                        );
                      })}
                    </div>

                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="primaryContact"
                        checked={contact.primary}
                        onChange={() => setPrimaryContact(contact.id)}
                        className="accent-primary"
                      />
                      Primary emergency contact
                    </label>
                  </div>
                ))}

                {errors.emergencyContacts && (
                  <p className="text-sm text-destructive">
                    {errors.emergencyContacts}
                  </p>
                )}
              </section>
            )}

            {/* Account configuration information */}

            {step === 5 && (
              <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground">
                Setting a system role does not create a login account or grant
                application access. Account invitations and permissions will be
                configured during authentication integration.
              </div>
            )}

            {/* Review all employee information */}

            {isReview && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 rounded-xl bg-primary/5 p-4">
                  <CheckCircle2 className="size-6 text-primary" />

                  <div>
                    <p className="font-medium">Review employee profile</p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Verify the information below before saving.
                    </p>
                  </div>
                </div>

                {employeeSteps.map((section, index) => (
                  <section
                    key={section.title}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-semibold">{section.title}</h3>

                      <button
                        type="button"
                        onClick={() => setStep(index)}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Edit
                      </button>
                    </div>

                    <dl className="grid gap-4 sm:grid-cols-2">
                      {section.fields.map((field) => (
                        <div key={field.name} className="min-w-0">
                          <dt className="text-xs text-muted-foreground">
                            {field.label}
                          </dt>

                          <dd className="mt-1 break-words text-sm font-medium">
                            {field.name === "managerId"
                              ? employees.find(
                                  (item) => item.id === values.managerId,
                                )
                                ? getEmployeeName(
                                    employees.find(
                                      (item) => item.id === values.managerId,
                                    )!,
                                  )
                                : "Not provided"
                              : field.type === "date"
                                ? formatEmployeeDate(values[field.name])
                                : values[field.name] || "Not provided"}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {section.emergencyContacts && (
                      <div className="mt-4 border-t border-border pt-4">
                        <h4 className="mb-3 text-sm font-medium">
                          Emergency contacts
                        </h4>

                        {values.emergencyContacts.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            No contacts provided.
                          </p>
                        ) : (
                          values.emergencyContacts.map((contact) => (
                            <div
                              key={contact.id}
                              className="mb-2 rounded-lg bg-muted/30 p-3 text-sm"
                            >
                              <p className="font-medium">
                                {contact.name} {contact.primary && "(Primary)"}
                              </p>

                              <p className="mt-1 text-xs text-muted-foreground">
                                {contact.relationship} · {contact.phone}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>

          {/* Wizard navigation */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5 sm:p-6">
            <Link
              href={cancelHref}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Link>

            <div className="flex gap-2">
              {step > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep((previous) => previous - 1);
                    setErrors({});
                  }}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
              )}

              <Button type="submit">
                {isReview ? (
                  <>
                    <Save className="size-4" />

                    {editing ? "Save changes" : "Create employee"}
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
