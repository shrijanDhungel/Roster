export const EMPLOYMENT_STATUSES = [
  "Onboarding",
  "Active",
  "Inactive",
  "Terminated",
] as const;

export const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Casual",
  "Contractor",
] as const;

export const AUSTRALIAN_STATES = [
  "ACT",
  "NSW",
  "NT",
  "QLD",
  "SA",
  "TAS",
  "VIC",
  "WA",
] as const;

export const EMPLOYEE_ROLES = ["Employee", "Manager"] as const;

export const PAY_BASES = ["Hourly", "Annual salary"] as const;

export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number];

export type EmergencyContact = {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  alternativePhone: string;
  email: string;
  primary: boolean;
};

// Empty employee record.

export const emptyEmployeeFields = {
  // Personal details
  employeeNumber: "",
  firstName: "",
  middleName: "",
  lastName: "",
  preferredName: "",
  dateOfBirth: "",
  gender: "",
  preferredLanguage: "",

  // Contact information
  personalEmail: "",
  workEmail: "",
  mobileNumber: "",
  alternativePhone: "",
  address: "",
  suburb: "",
  state: "",
  postcode: "",

  // Employment information
  jobTitle: "",
  employmentType: "",
  employmentStatus: "",
  startDate: "",
  endDate: "",
  probationReviewDate: "",
  contractExpiryDate: "",

  // Organisation assignment
  workplace: "",
  department: "",
  managerId: "",

  // Working arrangements
  contractedHours: "",
  preferredWorkingDays: "",
  schedulingNotes: "",

  // Pay information
  payBasis: "",
  payRate: "",
  awardName: "",
  awardClassification: "",

  // Account configuration
  role: "",
};

export type EmployeeFieldKey = keyof typeof emptyEmployeeFields;

export type EmployeeFormData = typeof emptyEmployeeFields & {
  emergencyContacts: EmergencyContact[];
};

export type Employee = EmployeeFormData & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type EmployeeErrors = Record<string, string>;

export function createEmptyEmployee(): EmployeeFormData {
  return {
    ...emptyEmployeeFields,
    emergencyContacts: [],
  };
}

export function createEmergencyContact(primary = false): EmergencyContact {
  return {
    id: crypto.randomUUID(),
    name: "",
    relationship: "",
    phone: "",
    alternativePhone: "",
    email: "",
    primary,
  };
}
