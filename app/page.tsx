import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Droplets,
  MapPin,
  ShieldAlert,
  Waves as WavesIcon,
} from "lucide-react";
import AnimatedContent from "../components/reactbits/AnimatedContent";
import BlurText from "../components/reactbits/BlurText";
import CountUp from "../components/reactbits/CountUp";
import ShinyText from "../components/reactbits/ShinyText";
import SpotlightCard from "../components/reactbits/SpotlightCard";
import Waves from "../components/reactbits/Waves";
import DatabaseBanner from "../components/DatabaseBanner";
import {
  MaintenanceStatusBadge,
  QualityStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
  SourceStatusBadge,
} from "../components/StatusBadge";
import { getCurrentUser } from "../lib/auth";
import {
  formatDateId,
  formatRelativeDaysId,
} from "../lib/format";
import { getDashboardOverview } from "../lib/queries";
import {
  CLARITY_LABELS,
  COLOR_LABELS,
  ISSUE_TYPE_LABELS,
  ODOR_LABELS,
  SOURCE_TYPE_LABELS,
  TASTE_LABELS,
} from "../lib/types";

async function DashboardContent() {
  const [overview, currentUser] = await Promise.all([
    getDashboardOverview(),
    getCurrentUser(),
  ]);

  const { dbState, stats, sources, upcomingSchedules, recentReports } = overview;

  return (
    <div className="space-y-8">
      <DatabaseBanner dbState={dbState} />

      {/* Hero Section with React Bits Waves + BlurText */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-900/15 bg-gradient-to-br from-white via-cyan-50/70 to-teal-50/90 p-6 shadow-[0_18px_50px_-24px_rgba(11,93,107,0.32)] sm:p-10">
        <Waves
          lineColor="rgba(13, 122, 138, 0.16)"
          waveAmpX={24}
          waveAmpY={12}
          xGap={18}
          yGap={32}
        />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-700/20 bg-white/90 px-3.5 py-1 text-xs font-semibold shadow-xs backdrop-blur">
              <WavesIcon className="h-3.5 w-3.5 text-teal-700" />
              <ShinyText>
                Sistem Pengawasan Air Bersih &amp; PAMSIMAS Desa
              </ShinyText>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              <BlurText text="Pantau Kejernihan Air Warga Secara Transparan" />
            </h1>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Awasi indikator fisik air sumur dan tandon bersama (pH, bau,
              warna, rasa, kejernihan), cek jadwal rutin pengurasan, serta
              laporkan kendala pasokan air desa secara langsung.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/laporan"
                className="inline-flex items-center gap-2 rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-700/20 transition hover:bg-teal-800"
              >
                <AlertTriangle className="h-4 w-4" />
                Laporkan Kendala Air
              </Link>
              <Link
                href={currentUser?.role === "PENGELOLA" ? "/kualitas" : "/edukasi"}
                className="inline-flex items-center gap-2 rounded-full border border-teal-900/15 bg-white/90 px-5 py-2.5 text-sm font-semibold text-teal-900 shadow-xs transition hover:bg-white"
              >
                {currentUser?.role === "PENGELOLA" ? (
                  <>
                    <Droplets className="h-4 w-4 text-teal-700" />
                    Catat Inspeksi Fisik
                  </>
                ) : (
                  <>
                    <BookOpen className="h-4 w-4 text-teal-700" />
                    Tips Filtrasi Rumah Tangga
                  </>
                )}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-900/10 bg-white/85 p-4 backdrop-blur-md lg:w-72">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Status Peran Aktif
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {currentUser ? currentUser.name : "Pengunjung Umum (Warga)"}
            </p>
            <p className="text-xs text-slate-600">
              {currentUser?.role === "PENGELOLA"
                ? "Akses penuh pencatatan kualitas, jadwal tandon & tindak lanjut laporan."
                : "Dapat memantau kualitas air, melihat jadwal pengurasan & melapor kendala."}
            </p>
            {!currentUser && (
              <Link
                href="/masuk"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
              >
                Masuk sebagai Pengelola / Warga
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 4 KPI Cards using SpotlightCard + CountUp */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sumber Layak Pakai
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                <CountUp to={stats.healthyCount} />
                <span className="ml-1 text-sm font-medium text-slate-400">
                  / {stats.totalSources}
                </span>
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Memenuhi standar fisik air bersih
              </p>
            </div>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="p-5"
          spotlightColor="rgba(245, 158, 11, 0.14)"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Perlu Perhatian
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                <CountUp to={stats.alertCount} />
              </p>
              <p className="mt-1 text-xs text-amber-700">
                Waspada atau sedang terkendala
              </p>
            </div>
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <ShieldAlert className="h-5 w-5" />
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="p-5"
          spotlightColor="rgba(14, 165, 233, 0.14)"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Jadwal Pengurasan
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                <CountUp to={stats.upcomingScheduleCount} />
              </p>
              <p className="mt-1 text-xs text-cyan-700">
                Agenda tandon &amp; sumur aktif
              </p>
            </div>
            <span className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <CalendarClock className="h-5 w-5" />
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="p-5"
          spotlightColor="rgba(244, 63, 94, 0.14)"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Laporan Kendala Aktif
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                <CountUp to={stats.activeReportCount} />
              </p>
              <p className="mt-1 text-xs text-rose-700">
                Menunggu &amp; dalam penanganan
              </p>
            </div>
            <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </span>
          </div>
        </SpotlightCard>
      </section>

      {/* Water Sources Condition Grid */}
      <AnimatedContent>
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Kondisi Terkini Sumber Air &amp; Tandon Desa
              </h2>
              <p className="text-sm text-slate-600">
                Ringkasan indikator pH, kejernihan, bau, warna, dan rasa pada
                pemeriksaan terbaru.
              </p>
            </div>
            <Link
              href="/kualitas"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
            >
              Lihat Riwayat &amp; Catat Kualitas
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sources.map((src) => (
              <SpotlightCard key={src.id} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {src.code} · {SOURCE_TYPE_LABELS[src.type]}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {src.name}
                    </h3>
                  </div>
                  <SourceStatusBadge status={src.status} />
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                  {src.location} ({src.rtRw})
                </p>

                {src.latestQuality ? (
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-semibold text-slate-700">
                        Cek: {formatDateId(src.latestQuality.checkDate)}
                      </span>
                      <QualityStatusBadge
                        status={src.latestQuality.overallStatus}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-slate-600">
                      <div>
                        pH:{" "}
                        <strong className="font-mono text-slate-900">
                          {src.latestQuality.ph.toFixed(1)}
                        </strong>
                      </div>
                      <div>
                        Kejernihan:{" "}
                        <strong className="text-slate-900">
                          {CLARITY_LABELS[src.latestQuality.clarity]}
                        </strong>
                      </div>
                      <div>
                        Bau:{" "}
                        <strong className="text-slate-900">
                          {ODOR_LABELS[src.latestQuality.odor]}
                        </strong>
                      </div>
                      <div>
                        Warna:{" "}
                        <strong className="text-slate-900">
                          {COLOR_LABELS[src.latestQuality.color]}
                        </strong>
                      </div>
                      <div className="col-span-2">
                        Rasa:{" "}
                        <strong className="text-slate-900">
                          {TASTE_LABELS[src.latestQuality.taste]}
                        </strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl border border-dashed border-slate-200 p-3 text-xs text-slate-500">
                    Belum ada catatan pemeriksaan fisik.
                  </p>
                )}
              </SpotlightCard>
            ))}
          </div>
        </section>
      </AnimatedContent>

      {/* Two-Column Operational Highlights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AnimatedContent delay={0.05}>
          <section className="rounded-2xl border border-cyan-900/10 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-900">
                  Jadwal Pengurasan Terdekat
                </h2>
              </div>
              <Link
                href="/jadwal"
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Semua Jadwal →
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingSchedules.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Tidak ada jadwal pengurasan dalam waktu dekat.
                </p>
              ) : (
                upcomingSchedules.map((sch) => (
                  <div
                    key={sch.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {sch.title}
                      </p>
                      <MaintenanceStatusBadge status={sch.status} />
                    </div>
                    <p className="mt-1 text-xs font-medium text-teal-800">
                      {sch.waterSourceName} ·{" "}
                      {formatDateId(sch.scheduledDate)} (
                      {formatRelativeDaysId(sch.scheduledDate)})
                    </p>
                    {sch.impactNotice && (
                      <p className="mt-1.5 text-xs text-slate-600">
                        Info warga: {sch.impactNotice}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </AnimatedContent>

        <AnimatedContent delay={0.1}>
          <section className="rounded-2xl border border-cyan-900/10 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Laporan Kendala Warga Terbaru
                </h2>
              </div>
              <Link
                href="/laporan"
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Kelola / Lapor →
              </Link>
            </div>

            <div className="space-y-3">
              {recentReports.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada laporan kendala pasokan air.
                </p>
              ) : (
                recentReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {ISSUE_TYPE_LABELS[rep.issueType]}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <SeverityBadge severity={rep.severity} />
                        <ReportStatusBadge status={rep.status} />
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {rep.locationDetail} · Dilaporkan {rep.reporterName}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-700">
                      {rep.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </AnimatedContent>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-56 animate-pulse rounded-3xl bg-cyan-100/60" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-white/80"
              />
            ))}
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
