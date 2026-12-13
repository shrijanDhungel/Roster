"use client";

import { createPreviewStore } from "@/lib/preview-store";

import {
  type Employee,
  type EmployeeErrors,
  type EmployeeFormData,
} from "./employee-types";

import { validateEmployee } from "./employee-utils";

const employeeStore = createPreviewStore<Employee[]>([]);

export const useEmployees = employeeStore.useStore;

type SaveEmployeeResult =
  | {
      success: true;
      id: string;
    }
  | {
      success: false;
      errors: EmployeeErrors;
    };

function normaliseEmployee(values: EmployeeFormData): EmployeeFormData {
  return {
    ...values,
    employeeNumber: values.employeeNumber.trim(),
    firstName: values.firstName.trim(),
    middleName: values.middleName.trim(),
    lastName: values.lastName.trim(),
    preferredName: values.preferredName.trim(),
    personalEmail: values.personalEmail.trim(),
    workEmail: values.workEmail.trim().toLowerCase(),
    jobTitle: values.jobTitle.trim(),
    workplace: values.workplace.trim(),
    department: values.department.trim(),
    emergencyContacts: values.emergencyContacts.map(
      (contact, index, contacts) => ({
        ...contact,
        name: contact.name.trim(),
        relationship: contact.relationship.trim(),
        phone: contact.phone.trim(),
        email: contact.email.trim(),
        primary: contacts.some((item) => item.primary)
          ? contact.primary
          : index === 0,
      }),
    ),
  };
}

export function saveEmployee(
  values: EmployeeFormData,
  employeeId?: string,
): SaveEmployeeResult {
  const employees = employeeStore.getSnapshot();

  const normalised = normaliseEmployee(values);

  const errors = validateEmployee(normalised, employees, employeeId);

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  const existing = employees.find((employee) => employee.id === employeeId);

  if (employeeId && !existing) {
    return {
      success: false,
      errors: {
        form: "Employee record was not found.",
      },
    };
  }

  const now = new Date().toISOString();

  const employee: Employee = {
    ...normalised,

    id: existing?.id || crypto.randomUUID(),

    createdAt: existing?.createdAt || now,

    updatedAt: now,
  };

  employeeStore.update((previous) =>
    existing
      ? previous.map((item) => (item.id === employee.id ? employee : item))
      : [...previous, employee],
  );

  return {
    success: true,
    id: employee.id,
  };
}
