import type { Metadata } from "next";

import EmployeeForm from "@/features/employees/employee-form";

export const metadata: Metadata = {
  title: "Edit Employee",
  description: "Update employee profile information.",
};

type EditEmployeePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditEmployeePage({
  params,
}: EditEmployeePageProps) {
  const { id } = await params;

  return <EmployeeForm employeeId={id} />;
}
