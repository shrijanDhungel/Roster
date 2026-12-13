import type { Metadata } from "next";

import EmployeeDirectory from "@/features/employees/employee-directory";

export const metadata: Metadata = {
  title: "Employees",
  description: "Manage employee profiles and workforce records.",
};

export default function EmployeesPage() {
  return <EmployeeDirectory />;
}
