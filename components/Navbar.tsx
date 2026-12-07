"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Droplets,
  LayoutDashboard,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/kualitas", label: "Kualitas Air", icon: Droplets },
  { href: "/jadwal", label: "Jadwal Tandon", icon: CalendarClock },
  { href: "/laporan", label: "Lapor Kendala", icon: AlertTriangle },
  { href: "/edukasi", label: "Edukasi Filtrasi", icon: BookOpen },
];

export default function Navbar({ userSlot }: { userSlot: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-900/10 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 text-white shadow-md shadow-teal-700/20">
            <Droplets className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              Air<span className="text-teal-700">Bersih</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Portal Kualitas Air &amp; Sumur Warga
            </span>
          </div>
        </Link>

        {/* React Bits PillNav inspired desktop navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-cyan-900/10 bg-slate-100/80 p-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:text-teal-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="rb-pill-nav-active"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-teal-700 to-cyan-700 shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {userSlot}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
            aria-label="Toggle menu navigasi"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-cyan-900/10 bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                    active
                      ? "bg-teal-700 text-white"
                      : "bg-slate-50 text-slate-700 hover:bg-teal-50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
