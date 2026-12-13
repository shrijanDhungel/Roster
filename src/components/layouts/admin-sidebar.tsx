"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import {
  CalendarCheck,
  LayoutDashboard,
  Building2,
  UsersRound,
  ClipboardCheck,
  CalendarDays,
  CalendarClock,
  Clock3,
  FileClock,
  CalendarOff,
  Scale,
  Wallet,
  ChartNoAxesCombined,
  ShieldCheck,
  Megaphone,
  ChartColumn,
  History,
  Settings,
  LogOut,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  ready?: boolean;
};

type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

const navigation: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        title: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        ready: true,
      },
      {
        title: "Organisation",
        href: "/admin/organisation",
        icon: Building2,
        ready: true,
      },
      {
        title: "Employees",
        href: "/admin/employees",
        icon: UsersRound,
        ready: true,
      },
      {
        title: "Onboarding",
        href: "/admin/onboarding",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    title: "Workforce",
    items: [
      {
        title: "Rostering",
        href: "/admin/rostering",
        icon: CalendarDays,
        ready: true,
      },
      {
        title: "Availability",
        href: "/admin/availability",
        icon: CalendarClock,
      },
      {
        title: "Attendance",
        href: "/admin/attendance",
        icon: Clock3,
      },
      {
        title: "Timesheets",
        href: "/admin/timesheets",
        icon: FileClock,
      },
      {
        title: "Leave",
        href: "/admin/leave",
        icon: CalendarOff,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        title: "Award Rules",
        href: "/admin/awards",
        icon: Scale,
      },
      {
        title: "Payroll",
        href: "/admin/payroll",
        icon: Wallet,
      },
      {
        title: "Labour Costs",
        href: "/admin/labour-costs",
        icon: ChartNoAxesCombined,
      },
      {
        title: "Compliance",
        href: "/admin/compliance",
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        title: "Communication",
        href: "/admin/communication",
        icon: Megaphone,
      },
      {
        title: "Reports",
        href: "/admin/reports",
        icon: ChartColumn,
      },
      {
        title: "Audit Logs",
        href: "/admin/audit-logs",
        icon: History,
      },
      {
        title: "Settings",
        href: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

interface AdminSidebarProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

// =========================================
// SIDEBAR CONTENT
// =========================================

function AdminSidebarContent({
  collapsed = false,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex h-18 shrink-0 items-center border-b border-sidebar-border px-5">
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          aria-label="Roasterly dashboard"
          className="flex items-center gap-3"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-white">
            <CalendarCheck className="size-5" />
          </div>

          {!collapsed && (
            <div>
              <p className="text-xl font-bold tracking-tight text-white">
                roasterly.
              </p>

              <p className="text-[9px] uppercase tracking-widest text-slate-400">
                Workforce Management
              </p>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-7">
          {navigation.map((group) => (
            <div key={group.title} className="space-y-2">
              {!collapsed && (
                <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">
                  {group.title}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  const itemClass = cn(
                    "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors",
                    collapsed && "justify-center px-2",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  );

                  if (!item.ready) {
                    return (
                      <span
                        key={item.href}
                        aria-disabled="true"
                        aria-label={`${item.title}, coming soon`}
                        title={`${item.title} — Coming soon`}
                        className={cn(
                          itemClass,
                          "cursor-not-allowed opacity-50",
                        )}
                      >
                        <Icon className="size-4.5 shrink-0" />

                        {!collapsed && (
                          <span className="truncate">{item.title}</span>
                        )}
                      </span>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      aria-label={item.title}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.title : undefined}
                      className={itemClass}
                    >
                      <Icon className="size-4.5 shrink-0" />

                      {!collapsed && (
                        <span className="truncate">{item.title}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-sidebar-border p-3">
        {!collapsed && (
          <div className="mb-3 rounded-lg bg-white/5 px-3 py-3">
            <p className="text-xs font-medium text-white">Admin Workspace</p>

            <p className="mt-1 text-[11px] text-slate-400">Frontend preview</p>
          </div>
        )}

        <Link
          href="/login"
          onClick={onNavigate}
          aria-label="Return to login"
          title="Return to login"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white",
            collapsed && "justify-center px-2",
          )}
        >
          <LogOut className="size-4 shrink-0" />

          {!collapsed && "Sign out"}
        </Link>
      </div>
    </aside>
  );
}

// =========================================
// SIDEBAR WRAPPER WITH SUSPENSE
// =========================================

export default function AdminSidebar(props: AdminSidebarProps) {
  return (
    <Suspense
      fallback={
        <aside className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
          <div className="h-18 shrink-0 border-b border-sidebar-border px-5" />
        </aside>
      }
    >
      <AdminSidebarContent {...props} />
    </Suspense>
  );
}
