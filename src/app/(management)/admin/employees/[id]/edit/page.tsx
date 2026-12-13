import { Suspense } from "react";

import type { Metadata } from "next";

import EmployeeForm from "@/features/employees/employee-form";

export const metadata: Metadata = {
  title: "Edit Employee",
  description: "Update employee information.",
};

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function EditEmployeeContent({ params }: PageProps) {
  const { id } = await params;

  return <EmployeeForm employeeId={id} />;
}

export default function EditEmployeePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading employee information...
        </div>
      }
    >
      <EditEmployeeContent params={params} />
    </Suspense>
  );
}
