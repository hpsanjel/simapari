"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  Users,
  UserCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { hasPermission, type Permission } from "@/config/permissions";
import type { SessionPayload } from "@/server/auth/session";
import { BrandLogo } from "@/components/shared/brand-logo";

interface AdminNavEntry {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  permission?: Permission;
}

const ADMIN_NAV_ITEMS: readonly AdminNavEntry[] = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Articles", href: "/admin/articles", icon: FileText },
  {
    label: "Categories & Tags",
    href: "/admin/categories",
    icon: FolderTree,
    permission: "categories:manage",
  },
  {
    label: "Authors",
    href: "/admin/authors",
    icon: UserCheck,
    permission: "authors:manage",
  },
  {
    label: "Media Library",
    href: "/admin/media",
    icon: ImageIcon,
    permission: "media:upload",
  },
  {
    label: "Comments",
    href: "/admin/comments",
    icon: MessageSquare,
    permission: "comments:moderate",
  },
  {
    label: "Advertisements",
    href: "/admin/advertisements",
    icon: Megaphone,
    permission: "ads:manage",
  },
  {
    label: "Users & Roles",
    href: "/admin/users",
    icon: Users,
    permission: "users:manage",
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    permission: "settings:manage",
  },
];

interface AdminShellProps {
  user: SessionPayload;
  children: ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const visibleItems = ADMIN_NAV_ITEMS.filter(
    (item) => !item.permission || hasPermission(user.role, item.permission)
  );

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="border-b border-sidebar-border px-4 py-4">
          <BrandLogo variant="compact" href="/admin/dashboard" />
          <p className="mt-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Newsroom CMS
          </p>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1 p-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-crimson text-white"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-sidebar-border p-3 space-y-2">
        <div className="rounded-sm bg-sidebar-accent px-3 py-2">
          <p className="truncate text-xs font-semibold text-foreground">
            {user.name}
          </p>
          <p className="truncate text-[0.6875rem] uppercase tracking-[0.06em] text-brand-crimson font-bold">
            {user.role.replace("_", " ")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-sidebar-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-sidebar-accent"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="inline-flex items-center justify-center gap-1 rounded-sm border border-sidebar-border bg-background px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-paper">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-sidebar-border bg-sidebar shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 rounded-sm p-1 text-ink-muted hover:bg-sidebar-accent"
            >
              <X className="h-4 w-4" />
            </button>
            {navContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background px-4 py-3 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-heading text-sm font-bold">
            Simapari Newsroom
          </span>
          <Link
            href="/admin/articles/create"
            className="rounded-sm bg-brand-crimson px-2.5 py-1.5 text-xs font-semibold text-white"
          >
            New Article
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
