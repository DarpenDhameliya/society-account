"use client";

import {
  BookOpen,
  IndianRupee,
  LayoutDashboard,
  Receipt,
  Building2,
  Settings,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/societies", label: "Societies", short: "Societies", icon: Building2, adminOnly: true },
  { href: "/dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard, inSociety: true },
  { href: "/members", label: "Members", short: "Members", icon: Users, inSociety: true, managerOnly: true },
  { href: "/payments", label: "Payments", short: "Payments", icon: IndianRupee, inSociety: true, managerOnly: true },
  { href: "/expenses", label: "Expenses", short: "Expenses", icon: Receipt, inSociety: true, managerOnly: true },
  { href: "/balance-sheet", label: "Balance sheet", short: "Balance", icon: BookOpen, inSociety: true },
  { href: "/settings", label: "Settings", short: "Settings", icon: Settings, inSociety: true, managerOnly: true },
  { href: "/profile", label: "My profile", short: "Profile", icon: User, desktopOnly: true },
];

export function Nav({
  isManager,
  isAdmin,
  hasSociety,
}: {
  isManager: boolean;
  isAdmin: boolean;
  hasSociety: boolean;
}) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:static lg:flex-col lg:gap-1 lg:border-t-0 lg:bg-transparent lg:px-3 lg:pb-0 print:hidden"
    >
      {links
        .filter((link) => !link.adminOnly || isAdmin)
        .filter((link) => !link.managerOnly || isManager)
        .filter((link) => !link.inSociety || hasSociety)
        .map(({ href, label, short, icon: Icon, desktopOnly }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`${desktopOnly ? "hidden lg:flex" : "flex"} min-w-0 flex-1 flex-col items-center gap-0.5 px-0.5 py-2 text-[11px] font-medium lg:flex-none lg:flex-row lg:gap-3 lg:rounded-lg lg:px-3 lg:py-2.5 lg:text-sm lg:whitespace-nowrap ${
                active
                  ? "text-brand-dark lg:bg-brand-soft"
                  : "text-muted hover:text-ink lg:hover:bg-canvas"
              }`}
            >
              <Icon size={22} aria-hidden className="lg:size-[18px]" />
              <span className="max-w-full truncate lg:hidden">{short}</span>
              <span className="hidden lg:inline">{label}</span>
            </Link>
          );
        })}
    </nav>
  );
}
