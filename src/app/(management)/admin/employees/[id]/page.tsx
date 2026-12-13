import type { Metadata } from "next";

import EmployeeProfile from "@/features/employees/employee-profile";

export const metadata: Metadata = {
  title: "Employee Profile",
  description: "View employee information and employment details.",
};

type EmployeeProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EmployeeProfilePage({
  params,
}: EmployeeProfilePageProps) {
  const { id } = await params;

  return <EmployeeProfile employeeId={id} />;
}
