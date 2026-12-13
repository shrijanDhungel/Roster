"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import {
  Bell,
  ChevronDown,
  ChevronRight,
  PanelLeft,
  Menu,
  LogOut,
  UserRound,
} from "lucide-react";

interface AdminHeaderProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleSidebar: () => void;
  onToggleMobile: () => void;
}

function AdminHeaderContent({
  collapsed,
  mobileOpen,
  onToggleSidebar,
  onToggleMobile,
}: AdminHeaderProps) {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);
  const currentPage = segments[segments.length - 1] || "dashboard";

  const pageTitle = currentPage
    .replaceAll("-", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

  return (
    <header className="sticky top-0 z-30 flex h-18 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-6">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="desktop-sidebar"
          className="hidden size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex"
        >
          <PanelLeft className="size-5" />
        </button>

        <button
          type="button"
          onClick={onToggleMobile}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          aria-controls="mobile-sidebar"
          className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="hidden h-6 w-px bg-border sm:block" />

        {/* Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">
            Workspace
          </span>

          <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />

          <span className="truncate font-medium text-foreground">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Notifications */}
        <details className="relative">
          <summary
            aria-label="Notifications"
            className="relative flex size-10 cursor-pointer list-none items-center justify-center rounded-lg text-muted-foreground hover:bg-muted [&::-webkit-details-marker]:hidden"
          >
            <Bell className="size-5" />

            <span className="absolute right-2 top-2 size-2 rounded-full bg-primary ring-2 ring-card" />
          </summary>

          <div className="absolute right-0 top-full mt-3 w-64 rounded-xl border border-border bg-popover p-4 shadow-lg sm:w-80">
            <h3 className="font-semibold">Notifications</h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Sample workforce updates
            </p>

            <div className="mt-4 space-y-4">
              <div className="border-b border-border pb-3">
                <p className="text-sm font-medium">
                  Timesheets awaiting approval
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  7 timesheets require review.
                </p>
              </div>

              <div>
                <p className="text-sm font-medium">New leave requests</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  3 requests are pending.
                </p>
              </div>
            </div>
          </div>
        </details>

        <div className="h-8 w-px bg-border" />

        {/* Profile */}
        <details className="relative">
          <summary
            aria-label="Account menu"
            className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              AD
            </div>

            <div className="hidden text-left md:block">
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-[11px] text-muted-foreground">System Admin</p>
            </div>

            <ChevronDown className="size-4 text-muted-foreground" />
          </summary>

          <div className="absolute right-0 top-full mt-4 w-56 rounded-xl border border-border bg-popover p-2 shadow-lg">
            <div className="flex items-center gap-3 px-3 py-3">
              <UserRound className="size-4 text-muted-foreground" />

              <div>
                <p className="text-sm font-medium">Administrator</p>
              </div>
            </div>

            <div className="my-1 h-px bg-border" />

            <Link
              href="/login"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-destructive hover:bg-destructive/5"
            >
              <LogOut className="size-4" />
              Sign out
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}

export default function AdminHeader(props: AdminHeaderProps) {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-30 flex h-18 shrink-0 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <span className="text-sm font-medium text-muted-foreground">
            Workspace
          </span>
        </header>
      }
    >
      <AdminHeaderContent {...props} />
    </Suspense>
  );
}
