"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";

const navigation = [
  {
    title: "General profile",
    href: "/admin/organisation",
    ready: true,
  },
  {
    title: "Workplaces",
    href: "/admin/organisation/workplaces",
    ready: "true",
  },
  {
    title: "Departments",
    href: "/admin/organisation/departments",
    ready: "true",
  },
  {
    title: "Teams",
    href: "/admin/organisation/teams",
  },
  {
    title: "Positions",
    href: "/admin/organisation/positions",
  },
  {
    title: "Cost centres",
    href: "/admin/organisation/cost-centres",
  },
  {
    title: "Employment types",
    href: "/admin/organisation/employment-types",
  },
  {
    title: "Permissions",
    href: "/admin/organisation/permissions",
  },
  {
    title: "Settings",
    href: "/admin/organisation/settings",
  },
];

export default function OrganisationNavigation() {
  const pathname = usePathname();
  return (
    <nav
      className="flex gap-6 overflow-x-auto border-b border-border"
      aria-label="Organisation Navigation"
    >
      {navigation.map((item) => {
        const isActive = pathname === item.href;
        const className = cn(
          "shrink-0 whitespace-nowrap border-b-2 px-1 pb-4 text-sm font-medium transition-colors",
          isActive
            ? "border-primary text-primary"
            : "border-transparent text-muted-foreground hover:text-foreground",
        );
        if (!item.ready) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              title="Coming soon"
              className={cn(className, "cursor-not-allowed opacity-50")}
            >
              {item.title}
            </span>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={className}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
