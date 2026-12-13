"use client";

import { useState, type ReactNode } from "react";

import AdminSidebar from "./admin-sidebar";
import AdminHeader from "./admin-header";

import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <div
        id="desktop-sidebar"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 transition-[width] duration-200 lg:block",
          collapsed ? "w-18" : "w-64",
        )}
      >
        <AdminSidebar collapsed={collapsed} />
      </div>

      {/* Main application */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleSidebar={() => setCollapsed((previous) => !previous)}
          onToggleMobile={() => setMobileOpen((previous) => !previous)}
        />

        {/* Mobile navigation */}
        <div id="mobile-sidebar" hidden={!mobileOpen} className="lg:hidden">
          <div className="h-[65dvh]">
            <AdminSidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>

        {/* Page content */}
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4 text-xs text-muted-foreground">
          <span>© Roasterly. All rights reserved.</span>
          <span>By Shridip Group </span>
        </footer>
      </div>
    </div>
  );
}
