import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Droplets,
} from "lucide-react";
import CountUp from "../components/reactbits/CountUp";
import DatabaseBanner from "../components/DatabaseBanner";
import {
  MaintenanceStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
  SourceStatusBadge,
} from "../components/StatusBadge";
import { getCurrentUser } from "../lib/auth";
import { formatDateId, formatRelativeDaysId } from "../lib/format";
import { getDashboardOverview } from "../lib/queries";
import {
  CLARITY_LABELS,
  COLOR_LABELS,
  ISSUE_TYPE_LABELS,
  ODOR_LABELS,
  SOURCE_TYPE_LABELS,
  TASTE_LABELS,
} from "../lib/types";

function getCalendarStamp(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "---" };
  const parts = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).formatToParts(date);
  return {
    day: parts.find((p) => p.type === "day")?.value ?? "--",
    month: (parts.find((p) => p.type === "month")?.value ?? "---").toUpperCase(),
  };
}

async function DashboardContent() {
  const [overview, currentUser] = await Promise.all([
    getDashboardOverview(),
    getCurrentUser(),
  ]);
  await io();
  const nowIso = new Date().toISOString();

  const { dbState, stats, sources, upcomingSchedules, recentReports } =
    overview;

  return (
    <div className="space-y-6">
      <DatabaseBanner dbState={dbState} />

      {/* Operational Page Header (Utilitarian, Non-AI) */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
            Ringkasan Operasional · PAMSIMAS &amp; Sumur Warga
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pemantauan Kualitas Air Bersih Desa
          </h1>
          <p className="text-sm text-slate-600">
            Catatan kondisi fisik air terkini (pH, bau, warna, rasa,
            kejernihan), jadwal pengurasan tandon bersama, dan tindak lanjut
            keluhan warga.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/laporan"
            className="inline-flex items-center gap-2 rounded-md bg-[#b91c1c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b]"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Laporkan Kendala Air
          </Link>
          <Link
            href={currentUser?.role === "PENGELOLA" ? "/kualitas" : "/edukasi"}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            {currentUser?.role === "PENGELOLA" ? (
              <>
                <Droplets className="h-3.5 w-3.5 text-[#0f4c81]" />
                Catat Pemeriksaan
              </>
            ) : (
              <>
                <BookOpen className="h-3.5 w-3.5 text-[#0f4c81]" />
                Panduan Filtrasi Rumah
              </>
            )}
          </Link>
        </div>
      </section>

      {/* Unified Divided 4-Cell KPI Strip */}
      <section className="grid grid-cols-2 divide-y divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0">
        <div className="p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Sumber Layak Pakai
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
            <CountUp to={stats.healthyCount} />
            <span className="ml-1 text-sm font-normal text-slate-400">
              / {stats.totalSources}
            </span>
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            Memenuhi baku mutu fisik
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Perlu Perhatian
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
            <CountUp to={stats.alertCount} />
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Status waspada / terkendala
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Jadwal Pengurasan
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
            <CountUp to={stats.upcomingScheduleCount} />
          </p>
          <p className="mt-1 text-xs text-[#0f4c81]">
            Agenda tandon &amp; sumur aktif
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Laporan Warga Aktif
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
            <CountUp to={stats.activeReportCount} />
          </p>
          <p className="mt-1 text-xs text-red-700">
            Menunggu / sedang ditangani
          </p>
        </div>
      </section>

      {/* Clear 4-Step Workflow Strip (Easy to understand & explain) */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Alur Kerja Portal AirBersih
          </h2>
          <span className="text-[11px] text-slate-500">
            Peran aktif:{" "}
            <strong className="text-slate-800">
              {currentUser
                ? `${currentUser.name} (${currentUser.role === "PENGELOLA" ? "Pengelola" : "Warga"})`
                : "Pengunjung Umum"}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/warga"
            className="rounded-md border border-slate-200 bg-slate-50 p-3 transition hover:border-[#0f4c81]"
          >
            <span className="font-mono text-[11px] font-bold text-[#0f4c81]">
              01 · DATA AWAL
            </span>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Daftarkan Warga &amp; Sumber
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              Pengelola membuat akun warga dan mencatat titik sumur atau tandon.
            </p>
          </Link>

          <Link
            href="/kualitas"
            className="rounded-md border border-slate-200 bg-slate-50 p-3 transition hover:border-[#0f4c81]"
          >
            <span className="font-mono text-[11px] font-bold text-[#0f4c81]">
              02 · PENGAWASAN
            </span>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Cek Fisik Kualitas Air
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              Catat pH, kejernihan, bau, warna, dan rasa air secara berkala.
            </p>
          </Link>

          <Link
            href="/jadwal"
            className="rounded-md border border-slate-200 bg-slate-50 p-3 transition hover:border-[#0f4c81]"
          >
            <span className="font-mono text-[11px] font-bold text-[#0f4c81]">
              03 · PEMELIHARAAN
            </span>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Jadwal Pengurasan Tandon
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              Warga tahu jadwal pengurasan rutin dan kapan air ditutup sementara.
            </p>
          </Link>

          <Link
            href="/laporan"
            className="rounded-md border border-slate-200 bg-slate-50 p-3 transition hover:border-[#0f4c81]"
          >
            <span className="font-mono text-[11px] font-bold text-[#0f4c81]">
              04 · TINDAK LANJUT
            </span>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Lapor Kendala &amp; Filtrasi
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              Warga lapor air mati/keruh dan pantau perbaikannya hingga selesai.
            </p>
          </Link>
        </div>
      </section>

      {/* Main Asymmetric Split: 8-col Water Sources Ledger + 4-col Operational Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Status Terkini Sumber Air &amp; Tandon Bersama
                </h2>
                <p className="text-xs text-slate-500">
                  Indikator fisik berdasarkan pemeriksaan berkala terakhir
                </p>
              </div>
              <Link
                href="/kualitas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f4c81] hover:underline"
              >
                Riwayat Lengkap
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-200">
              {sources.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  <p className="font-semibold text-slate-700">
                    Belum ada sumber air yang terdaftar.
                  </p>
                  <p className="mt-1">
                    {currentUser?.role === "PENGELOLA"
                      ? "Tambahkan sumur atau tandon pertama melalui menu Kualitas Air."
                      : "Pengelola PAMSIMAS dapat masuk untuk menambahkan data sumber air desa."}
                  </p>
                  <Link
                    href={currentUser?.role === "PENGELOLA" ? "/kualitas" : "/masuk"}
                    className="mt-3 inline-block rounded-md bg-[#0f4c81] px-3.5 py-1.5 font-semibold text-white hover:bg-[#0a3861]"
                  >
                    {currentUser?.role === "PENGELOLA"
                      ? "Tambah Sumber Air"
                      : "Masuk Pengelola"}
                  </Link>
                </div>
              ) : (
                sources.map((src) => (
                <div
                  key={src.id}
                  className="p-4 transition-colors hover:bg-slate-50/70 sm:px-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                          {src.code}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                          {src.name}
                        </h3>
                        <span className="text-[11px] text-slate-500">
                          · {SOURCE_TYPE_LABELS[src.type]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {src.location} ({src.rtRw})
                        {src.capacityLiters
                          ? ` · Kapasitas ${src.capacityLiters.toLocaleString("id-ID")} L`
                          : ""}
                      </p>
                    </div>
                    <SourceStatusBadge status={src.status} />
                  </div>

                  {src.latestQuality ? (
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-md border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs sm:grid-cols-6">
                      <div>
                        <span className="block text-[10px] font-medium uppercase text-slate-500">
                          pH
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            src.latestQuality.ph < 6.5 ||
                            src.latestQuality.ph > 8.5
                              ? "text-amber-700"
                              : "text-slate-900"
                          }`}
                        >
                          {src.latestQuality.ph.toFixed(1)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-medium uppercase text-slate-500">
                          Kejernihan
                        </span>
                        <span className="font-medium text-slate-900">
                          {CLARITY_LABELS[src.latestQuality.clarity]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-medium uppercase text-slate-500">
                          Bau
                        </span>
                        <span className="font-medium text-slate-900">
                          {ODOR_LABELS[src.latestQuality.odor]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-medium uppercase text-slate-500">
                          Warna
                        </span>
                        <span className="font-medium text-slate-900">
                          {COLOR_LABELS[src.latestQuality.color]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-medium uppercase text-slate-500">
                          Rasa
                        </span>
                        <span className="font-medium text-slate-900">
                          {TASTE_LABELS[src.latestQuality.taste]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-medium uppercase text-slate-500">
                          Diperiksa
                        </span>
                        <span className="font-medium text-slate-700">
                          {formatDateId(src.latestQuality.checkDate)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-xs italic text-slate-500">
                      Belum ada catatan pemeriksaan fisik.
                    </p>
                  )}
                  {(src.status === "WASPADA" || src.status === "TERKENDALA") && (
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-amber-800">
                        {src.status === "WASPADA"
                          ? "Disarankan penyaringan / pengendapan di rumah."
                          : "Tidak dianjurkan dikonsumsi langsung sebelum difiltrasi & direbus."}
                      </span>
                      <Link
                        href="/edukasi"
                        className="shrink-0 font-semibold text-[#0f4c81] hover:underline"
                      >
                        Tips Filtrasi →
                      </Link>
                    </div>
                  )}
                </div>
              )))}
            </div>
          </div>
        </section>

        {/* Operational Right Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Upcoming Schedules */}
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#0f4c81]" />
                <h2 className="text-sm font-bold text-slate-900">
                  Agenda Pengurasan
                </h2>
              </div>
              <Link
                href="/jadwal"
                className="text-xs font-semibold text-[#0f4c81] hover:underline"
              >
                Semua
              </Link>
            </div>

            <div className="divide-y divide-slate-200">
              {upcomingSchedules.length === 0 ? (
                <p className="p-4 text-xs text-slate-500">
                  Tidak ada jadwal pemeliharaan dalam waktu dekat.
                </p>
              ) : (
                upcomingSchedules.map((sch) => {
                  const stamp = getCalendarStamp(sch.scheduledDate);
                  return (
                    <div key={sch.id} className="flex gap-3 p-4">
                      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded border border-slate-200 bg-slate-50 text-center">
                        <span className="font-mono text-sm font-bold leading-none text-slate-900">
                          {stamp.day}
                        </span>
                        <span className="mt-0.5 text-[9px] font-bold uppercase text-[#0f4c81]">
                          {stamp.month}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold leading-snug text-slate-900">
                            {sch.title}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {sch.waterSourceName} ·{" "}
                          {formatRelativeDaysId(sch.scheduledDate, nowIso)}
                        </p>
                        <MaintenanceStatusBadge status={sch.status} />
                        {sch.impactNotice && (
                          <p className="mt-1.5 border-l-2 border-amber-500 pl-2 text-[11px] text-slate-600">
                            {sch.impactNotice}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Outage Reports */}
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-700" />
                <h2 className="text-sm font-bold text-slate-900">
                  Laporan Kendala Warga
                </h2>
              </div>
              <Link
                href="/laporan"
                className="text-xs font-semibold text-[#0f4c81] hover:underline"
              >
                Kelola
              </Link>
            </div>

            <div className="divide-y divide-slate-200">
              {recentReports.length === 0 ? (
                <p className="p-4 text-xs text-slate-500">
                  Tidak ada laporan kendala pasokan.
                </p>
              ) : (
                recentReports.map((rep) => (
                  <div key={rep.id} className="space-y-1.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        #LP-{String(rep.id).padStart(3, "0")}
                      </span>
                      <div className="flex items-center gap-1">
                        <SeverityBadge severity={rep.severity} />
                        <ReportStatusBadge status={rep.status} />
                      </div>
                    </div>
                    <p className="text-xs font-bold text-slate-900">
                      {ISSUE_TYPE_LABELS[rep.issueType]}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {rep.locationDetail}
                    </p>
                    <p className="line-clamp-2 text-xs text-slate-700">
                      {rep.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-24 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-24 animate-pulse rounded-lg bg-white" />
          <div className="h-96 animate-pulse rounded-lg bg-white" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
