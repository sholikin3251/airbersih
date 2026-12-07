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
    "Platform pengawasan kejernihan air sumur/PAM desa, jadwal rutin pengurasan tandon bersama, pelaporan kendala pasokan air, serta edukasi filtrasi rumah tangga.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar
          userSlot={
            <Suspense
              fallback={
                <div className="h-8 w-28 animate-pulse rounded-full bg-slate-200" />
              }
            >
              <UserMenu />
            </Suspense>
          }
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
        <footer className="border-t border-cyan-900/10 bg-white/70 py-5 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p>
              <strong className="font-semibold text-slate-700">AirBersih</strong>{" "}
              — Portal Pengawasan Air Bersih &amp; PAMSIMAS Desa
            </p>
            <p>
              Standar acuan fisik air bersih: pH 6,5–8,5 · Jernih · Tidak Berbau ·
              Tidak Berasa
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
