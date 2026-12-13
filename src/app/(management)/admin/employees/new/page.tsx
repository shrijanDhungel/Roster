import type { Metadata } from "next";

import EmployeeForm from "@/features/employees/employee-form";

export const metadata: Metadata = {
  title: "Create Employee",
  description: "Create a new employee profile.",
};

export default function CreateEmployeePage() {
  return <EmployeeForm />;
}
