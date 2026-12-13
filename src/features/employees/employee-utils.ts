import {
  AUSTRALIAN_STATES,
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_TYPES,
  EMPLOYEE_ROLES,
  PAY_BASES,
  type Employee,
  type EmployeeErrors,
  type EmployeeFormData,
} from "./employee-types";

export function getEmployeeName(employee: EmployeeFormData) {
  return [employee.preferredName || employee.firstName, employee.lastName]
    .filter(Boolean)
    .join(" ");
}

export function getEmployeeInitials(employee: EmployeeFormData) {
  return [employee.preferredName || employee.firstName, employee.lastName]
    .filter(Boolean)
    .map((value) => value.charAt(0).toUpperCase())
    .join("");
}

export function formatEmployeeDate(date: string) {
  if (!date) {
    return "Not provided";
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(parsed.getTime())) {
    return "Invalid date";
  }

  return parsed.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getStatusClass(status: string) {
  switch (status) {
    case "Active":
      return "bg-green-50 text-green-700";

    case "Onboarding":
      return "bg-blue-50 text-blue-700";

    case "Inactive":
      return "bg-slate-100 text-slate-600";

    case "Terminated":
      return "bg-red-50 text-red-700";

    default:
      return "bg-muted text-muted-foreground";
  }
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function includesValue(options: readonly string[], value: string) {
  return options.includes(value);
}

export function validateEmployee(
  values: EmployeeFormData,
  employees: Employee[],
  currentId?: string,
): EmployeeErrors {
  const errors: EmployeeErrors = {};

  const requiredFields = [
    ["employeeNumber", "Employee number"],
    ["firstName", "First name"],
    ["lastName", "Last name"],
    ["jobTitle", "Job title"],
    ["employmentType", "Employment type"],
    ["employmentStatus", "Employment status"],
    ["startDate", "Employment start date"],
  ] as const;

  requiredFields.forEach(([field, label]) => {
    if (!values[field].trim()) {
      errors[field] = `${label} is required.`;
    }
  });

  // Prevent duplicate employee numbers.
  if (
    values.employeeNumber.trim() &&
    employees.some(
      (employee) =>
        employee.id !== currentId &&
        employee.employeeNumber.trim().toLowerCase() ===
          values.employeeNumber.trim().toLowerCase(),
    )
  ) {
    errors.employeeNumber = "This employee number already exists.";
  }

  // Validate email addresses.
  for (const field of ["personalEmail", "workEmail"] as const) {
    const value = values[field].trim();

    if (value && !validEmail(value)) {
      errors[field] = "Enter a valid email address.";
    }
  }

  if (
    values.workEmail.trim() &&
    employees.some(
      (employee) =>
        employee.id !== currentId &&
        employee.workEmail.trim().toLowerCase() ===
          values.workEmail.trim().toLowerCase(),
    )
  ) {
    errors.workEmail = "This work email is already in use.";
  }

  // Validate Australian address fields.
  if (values.postcode && !/^\d{4}$/.test(values.postcode)) {
    errors.postcode = "Enter a four-digit Australian postcode.";
  }

  if (values.state && !includesValue(AUSTRALIAN_STATES, values.state)) {
    errors.state = "Select a valid state or territory.";
  }

  // Validate employment options.
  if (
    values.employmentType &&
    !includesValue(EMPLOYMENT_TYPES, values.employmentType)
  ) {
    errors.employmentType = "Select a valid employment type.";
  }

  if (
    values.employmentStatus &&
    !includesValue(EMPLOYMENT_STATUSES, values.employmentStatus)
  ) {
    errors.employmentStatus = "Select a valid employment status.";
  }

  // Validate dates.
  const dateFields = [
    "dateOfBirth",
    "startDate",
    "endDate",
    "probationReviewDate",
    "contractExpiryDate",
  ] as const;

  dateFields.forEach((field) => {
    if (values[field] && !validDate(values[field])) {
      errors[field] = "Enter a valid date.";
    }
  });

  if (
    values.dateOfBirth &&
    validDate(values.dateOfBirth) &&
    new Date(`${values.dateOfBirth}T00:00:00`) > new Date()
  ) {
    errors.dateOfBirth = "Date of birth cannot be in the future.";
  }

  for (const field of [
    "endDate",
    "probationReviewDate",
    "contractExpiryDate",
  ] as const) {
    if (
      values[field] &&
      values.startDate &&
      validDate(values[field]) &&
      validDate(values.startDate) &&
      values[field] < values.startDate
    ) {
      errors[field] = "Date cannot be before the employment start date.";
    }
  }

  if (values.employmentStatus === "Terminated" && !values.endDate) {
    errors.endDate = "An end date is required for terminated employees.";
  }

  // Validate reporting manager.
  if (values.managerId) {
    if (
      values.managerId === currentId ||
      !employees.some((employee) => employee.id === values.managerId)
    ) {
      errors.managerId = "Select a valid reporting manager.";
    } else {
      // Prevent circular reporting relationships.
      const visited = new Set<string>();
      let managerId = values.managerId;

      while (managerId) {
        if (managerId === currentId || visited.has(managerId)) {
          errors.managerId = "This creates a circular reporting relationship.";
          break;
        }

        visited.add(managerId);

        managerId =
          employees.find((employee) => employee.id === managerId)?.managerId ||
          "";
      }
    }
  }

  // Validate contracted working hours.
  if (values.contractedHours !== "") {
    const hours = Number(values.contractedHours);

    if (!Number.isFinite(hours) || hours < 0 || hours > 168) {
      errors.contractedHours = "Enter valid weekly contracted hours.";
    }
  }

  // Validate pay information.
  if (values.payRate !== "") {
    const rate = Number(values.payRate);

    if (!Number.isFinite(rate) || rate < 0) {
      errors.payRate = "Enter a valid pay amount.";
    }

    if (!values.payBasis) {
      errors.payBasis = "Select a pay basis.";
    }
  }

  if (values.payBasis && !includesValue(PAY_BASES, values.payBasis)) {
    errors.payBasis = "Select a valid pay basis.";
  }

  if (values.role && !includesValue(EMPLOYEE_ROLES, values.role)) {
    errors.role = "Select a valid system role.";
  }

  // Validate emergency contacts.
  values.emergencyContacts.forEach((contact, index) => {
    if (
      !contact.name.trim() ||
      !contact.relationship.trim() ||
      !contact.phone.trim()
    ) {
      errors.emergencyContacts = `Contact ${index + 1}: name, relationship and phone are required.`;
    } else if (contact.email.trim() && !validEmail(contact.email.trim())) {
      errors.emergencyContacts = `Contact ${index + 1}: enter a valid email address.`;
    }
  });

  return errors;
}
