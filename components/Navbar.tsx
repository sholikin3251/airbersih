"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplets, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/kualitas", label: "Kualitas Air" },
  { href: "/jadwal", label: "Jadwal Tandon" },
  { href: "/laporan", label: "Lapor Kendala" },
  { href: "/edukasi", label: "Tips Filtrasi" },
  { href: "/warga", label: "Akun Warga" },
];

export default function Navbar({ userSlot }: { userSlot: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-[#0f4c81] px-4 py-1 text-[11px] text-blue-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span>
            Portal Pengawasan Air Bersih &amp; Sumur Warga · PAMSIMAS Desa
          </span>
          <span className="hidden font-mono sm:inline">
            Standar Air Bersih: pH 6,5–8,5 · Jernih · Tidak Berbau
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0f4c81] text-white">
              <Droplets className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">
              AirBersih
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border-b-2 px-3 py-4 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#0f4c81] text-[#0f4c81]"
                      : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 py-2.5">
          {userSlot}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 lg:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2 text-xs font-semibold ${
                    active
                      ? "bg-[#0f4c81] text-white"
                      : "text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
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
