import {
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_TYPES,
  AUSTRALIAN_STATES,
  EMPLOYEE_ROLES,
  PAY_BASES,
  type EmployeeFieldKey,
} from "./employee-types";

export type EmployeeField = {
  name: EmployeeFieldKey;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "date" | "number" | "select" | "textarea";
  options?: readonly string[];
  required?: boolean;
  fullWidth?: boolean;
  min?: string;
  max?: string;
  step?: string;
};

export type EmployeeFormStep = {
  title: string;
  description: string;
  fields: EmployeeField[];
  emergencyContacts?: boolean;
};

export const employeeSteps: EmployeeFormStep[] = [
  // =====================================
  // STEP 1: PERSONAL INFORMATION
  // =====================================
  {
    title: "Personal information",
    description: "Enter the employee's basic information.",
    fields: [
      {
        name: "employeeNumber",
        label: "Employee number",
        placeholder: "Enter employee number",
        required: true,
      },
      {
        name: "firstName",
        label: "First name",
        placeholder: "Enter first name",
        required: true,
      },
      {
        name: "middleName",
        label: "Middle name",
        placeholder: "Enter middle name",
      },
      {
        name: "lastName",
        label: "Last name",
        placeholder: "Enter last name",
        required: true,
      },
      {
        name: "preferredName",
        label: "Preferred name",
        placeholder: "Enter preferred name",
      },
      {
        name: "dateOfBirth",
        label: "Date of birth",
        type: "date",
      },
      {
        name: "gender",
        label: "Gender (optional)",
        type: "select",
        options: ["Male", "Female", "Non-binary", "Prefer not to say", "Other"],
      },
      {
        name: "preferredLanguage",
        label: "Preferred language",
        placeholder: "Enter preferred language",
      },
    ],
  },

  // =====================================
  // STEP 2: CONTACT INFORMATION
  // =====================================
  {
    title: "Contact information",
    description: "Manage contact and emergency details.",
    emergencyContacts: true,
    fields: [
      {
        name: "personalEmail",
        label: "Personal email",
        type: "email",
        placeholder: "Enter personal email",
      },
      {
        name: "workEmail",
        label: "Work email",
        type: "email",
        placeholder: "Enter work email",
      },
      {
        name: "mobileNumber",
        label: "Mobile number",
        type: "tel",
        placeholder: "Enter mobile number",
      },
      {
        name: "alternativePhone",
        label: "Alternative phone",
        type: "tel",
        placeholder: "Enter alternative phone",
      },
      {
        name: "address",
        label: "Residential address",
        placeholder: "Enter street address",
        fullWidth: true,
      },
      {
        name: "suburb",
        label: "Suburb",
        placeholder: "Enter suburb",
      },
      {
        name: "state",
        label: "State or territory",
        type: "select",
        options: AUSTRALIAN_STATES,
      },
      {
        name: "postcode",
        label: "Postcode",
        placeholder: "Enter postcode",
      },
    ],
  },

  // =====================================
  // STEP 3: EMPLOYMENT INFORMATION
  // =====================================
  {
    title: "Employment information",
    description: "Configure employment and organisation details.",
    fields: [
      {
        name: "jobTitle",
        label: "Job title",
        placeholder: "Enter job title",
        required: true,
      },
      {
        name: "employmentType",
        label: "Employment type",
        type: "select",
        options: EMPLOYMENT_TYPES,
        required: true,
      },
      {
        name: "employmentStatus",
        label: "Employment status",
        type: "select",
        options: EMPLOYMENT_STATUSES,
        required: true,
      },
      {
        name: "startDate",
        label: "Employment start date",
        type: "date",
        required: true,
      },
      {
        name: "endDate",
        label: "Employment end date",
        type: "date",
      },
      {
        name: "probationReviewDate",
        label: "Probation review date",
        type: "date",
      },
      {
        name: "contractExpiryDate",
        label: "Contract expiry date",
        type: "date",
      },
      {
        name: "workplace",
        label: "Primary workplace",
        placeholder: "Enter workplace",
      },
      {
        name: "department",
        label: "Department",
        placeholder: "Enter department",
      },
      {
        name: "managerId",
        label: "Reporting manager",
        type: "select",
      },
    ],
  },

  // =====================================
  // STEP 4: WORKING ARRANGEMENTS
  // =====================================
  {
    title: "Working arrangements",
    description: "Configure scheduling and contracted hours.",
    fields: [
      {
        name: "contractedHours",
        label: "Contracted weekly hours",
        type: "number",
        min: "0",
        max: "168",
        step: "0.25",
        placeholder: "Enter contracted hours",
      },
      {
        name: "preferredWorkingDays",
        label: "Preferred working days",
        placeholder: "Enter preferred working days",
      },
      {
        name: "schedulingNotes",
        label: "Scheduling notes",
        type: "textarea",
        placeholder: "Enter scheduling preferences",
        fullWidth: true,
      },
    ],
  },

  // =====================================
  // STEP 5: PAY INFORMATION
  // =====================================
  {
    title: "Pay information",
    description: "Configure pay and employment classification.",
    fields: [
      {
        name: "payBasis",
        label: "Pay basis",
        type: "select",
        options: PAY_BASES,
      },
      {
        name: "payRate",
        label: "Base pay amount (AUD)",
        type: "number",
        min: "0",
        step: "0.01",
        placeholder: "Enter pay amount",
      },
      {
        name: "awardName",
        label: "Applicable award",
        placeholder: "Enter applicable award",
        fullWidth: true,
      },
      {
        name: "awardClassification",
        label: "Award classification",
        placeholder: "Enter classification level",
        fullWidth: true,
      },
    ],
  },

  // =====================================
  // STEP 6: ACCOUNT CONFIGURATION
  // =====================================
  {
    title: "Account configuration",
    description: "Configure intended application access.",
    fields: [
      {
        name: "role",
        label: "Intended system role",
        type: "select",
        options: EMPLOYEE_ROLES,
      },
    ],
  },
];
