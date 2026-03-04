"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  ArrowRightLeft,
  Bell,
  Settings,
  FileText,
  ChevronLeft,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const PLAN_LABELS: Record<string, string> = {
  kesif: "Keşif Planı",
  operasyon: "Operasyon Planı",
  kurumsal: "Kurumsal Plan",
};

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Ülke Profili",
    href: "/ulke/DE",
    icon: Globe,
  },
  {
    label: "Karşılaştırma",
    href: "/karsilastir",
    icon: ArrowRightLeft,
  },
  {
    label: "Raporlar",
    href: "/rapor",
    icon: FileText,
  },
  {
    label: "Uyarılar",
    href: "/izleme",
    icon: Bell,
  },
];

const bottomItems = [
  {
    label: "Ayarlar",
    href: "/ayarlar",
    icon: Settings,
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "Kullanıcı";
  const initials = user
    ? (user.firstName?.[0] ?? "") + (user.lastName?.[0] ?? "")
    : "KL";
  const planLabel = PLAN_LABELS[user?.plan ?? "kesif"] ?? "Keşif Planı";

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r border-white/[0.06] bg-tg-slate transition-all duration-200",
        collapsed ? "w-[68px]" : "w-[240px]"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.06] px-4">
        {!collapsed && (
          <Link href="/dashboard">
            <Logo />
          </Link>
        )}
        <button
          onClick={onToggle}
          className={cn(
            "flex size-8 items-center justify-center rounded-md text-tg-mist hover:bg-white/[0.06] hover:text-tg-cloud",
            collapsed && "mx-auto"
          )}
          aria-label={collapsed ? "Sidebar'ı genişlet" : "Sidebar'ı daralt"}
        >
          <ChevronLeft
            className={cn(
              "size-4 transition-transform",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-tg-emerald/10 font-medium text-tg-emerald"
                  : "text-tg-mist hover:bg-white/[0.04] hover:text-tg-cloud",
                collapsed && "justify-center px-0"
              )}
            >
              <item.icon className="size-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom items */}
      <div className="border-t border-white/[0.06] p-3">
        {bottomItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-white/[0.06] font-medium text-tg-cloud"
                  : "text-tg-mist hover:bg-white/[0.04] hover:text-tg-cloud",
                collapsed && "justify-center px-0"
              )}
            >
              <item.icon className="size-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}

        {/* Logout button */}
        <button
          onClick={signOut}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-tg-mist transition-colors hover:bg-white/[0.04] hover:text-tg-rose",
            collapsed && "justify-center px-0"
          )}
        >
          <LogOut className="size-[18px] shrink-0" />
          {!collapsed && <span>Çıkış Yap</span>}
        </button>

        {/* User profile */}
        {!collapsed && (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
            <div className="flex size-8 items-center justify-center rounded-full bg-tg-emerald/15 text-xs font-bold uppercase text-tg-emerald">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-tg-cloud">
                {fullName}
              </div>
              <div className="truncate text-[11px] text-tg-mist/60">
                {planLabel}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
