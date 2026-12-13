import type { ReactNode } from "react";
import OrganisationNavigation from "@/features/organisation/organisation-navigation";

export default function OrganisationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Organisation
        </h1>

        <p className="text-sm text-muted-foreground">
          Manage your business structure, workplaces and operational settings.
        </p>
      </div>

      {/* Organisation navigation */}
      <OrganisationNavigation />

      {/* Page content */}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
