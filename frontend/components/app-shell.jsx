"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CarFront,
  CircleGauge,
  ClipboardList,
  ContactRound,
  LayoutDashboard,
  LogOut,
  Package,
  TimerReset,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";

const navItems = [
  { href: "/dashboard", label: "Operations Hub", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: CarFront },
  { href: "/leads", label: "Leads", icon: ClipboardList },
  { href: "/tasks", label: "Follow-ups", icon: TimerReset },
  { href: "/deals", label: "Deals", icon: CircleGauge },
  { href: "/customers", label: "Customers", icon: ContactRound },
  { href: "/service", label: "Service", icon: Wrench },
  { href: "/parts", label: "Parts", icon: Package },
];

export function AppShell({ title, subtitle, actions, children, contentClassName = "" }) {
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();
  const routeAccent = pathname.split("/")[1] || "dashboard";

  return (
    <div className="shell-grid">
      <aside className={`shell-sidebar border-r border-[var(--line)] bg-[rgba(255,255,255,0.5)] px-4 py-5 backdrop-blur-xl route-accent-${routeAccent}`}>
        <div className="mb-4 rounded-[18px] bg-[linear-gradient(160deg,#132a31,#213b45)] px-4 py-3 text-white shadow-lg">
          <h1 className="text-base font-bold leading-tight">Automotive Retail Portal</h1>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                  active
                    ? "bg-[rgba(198,93,46,0.14)] text-[var(--brand-dark)]"
                    : "text-[var(--muted)] hover:bg-white/70 hover:text-[var(--foreground)]"
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-3 rounded-[20px] border border-[var(--line)] bg-white/70 p-4">
          <p className="section-title">Signed in</p>
          <p className="mt-2 text-[13px] font-semibold">{user?.name}</p>
          <p className="mt-1 text-[13px] text-[var(--muted)]">{user?.email}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{user?.role}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex items-center gap-2 rounded-xl bg-[rgba(20,16,15,0.06)] px-3 py-2 text-[13px] font-semibold text-[var(--foreground)] transition hover:bg-[rgba(20,16,15,0.12)]"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </aside>

      <main className="shell-main px-4 py-4 lg:px-6 lg:py-4">
        <header className={`panel panel-strong mb-4 rounded-[24px] px-5 py-4 route-accent-${routeAccent}`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="section-title">Automotive Retail Portal</p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight">{title}</h2>
              {subtitle ? <p className="mt-1.5 max-w-3xl text-[13px] text-[var(--muted)]">{subtitle}</p> : null}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {actions}
              <div className="rounded-xl bg-white px-3 py-2 text-[13px] font-semibold">
                {isAdmin ? "Admin access" : user?.role === "sales" ? "Sales access" : "Service access"}
              </div>
            </div>
          </div>
        </header>
        <div className={`shell-content ${contentClassName}`.trim()}>{children}</div>
      </main>
    </div>
  );
}
