import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import Navbar from "../components/Navbar";
import UserMenu from "../components/UserMenu";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AirBersih — Portal Pemantauan Kualitas Air Bersih & Sumur Warga",
  description:
    "Sistem pengawasan kejernihan air sumur/PAM desa, jadwal pengurasan tandon bersama, pelaporan kendala pasokan air, serta panduan filtrasi rumah tangga.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#f6f7f9] text-slate-900">
        <Navbar
          userSlot={
            <Suspense
              fallback={
                <div className="h-8 w-28 animate-pulse rounded-md bg-slate-200" />
              }
            >
              <UserMenu />
            </Suspense>
          }
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-500">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
            <p>
              <span className="font-semibold text-slate-800">AirBersih</span> ·
              Portal Pengawasan Kualitas Air &amp; PAMSIMAS Desa
            </p>
            <p className="font-mono text-[11px] text-slate-500">
              Acuan Air Bersih: pH 6,5–8,5 · Jernih · Tidak Berbau · Tidak
              Berasa
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
