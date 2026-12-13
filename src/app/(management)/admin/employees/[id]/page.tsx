import { Suspense } from "react";

import type { Metadata } from "next";

import EmployeeProfile from "@/features/employees/employee-profile";

export const metadata: Metadata = {
  title: "Employee Profile",
  description: "View employee information.",
};

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function EmployeeProfileContent({ params }: PageProps) {
  const { id } = await params;

  return <EmployeeProfile employeeId={id} />;
}

export default function EmployeeProfilePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading employee profile...
        </div>
      }
    >
      <EmployeeProfileContent params={params} />
    </Suspense>
  );
}
