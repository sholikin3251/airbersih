import { io } from "next/cache";
import { Suspense } from "react";
import DatabaseBanner from "../../components/DatabaseBanner";
import ScheduleClient from "../../components/ScheduleClient";
import { getCurrentUser } from "../../lib/auth";
import {
  getMaintenanceSchedules,
  getWaterSourcesWithLatestQuality,
} from "../../lib/queries";

async function ScheduleSection() {
  const [schedulesRes, sourcesRes, currentUser] = await Promise.all([
    getMaintenanceSchedules(),
    getWaterSourcesWithLatestQuality(),
    getCurrentUser(),
  ]);
  await io();
  const nowIso = new Date().toISOString();

  return (
    <>
      <DatabaseBanner dbState={schedulesRes.dbState} />
      <ScheduleClient
        schedules={schedulesRes.data}
        sources={sourcesRes.data}
        currentUser={currentUser}
        nowIso={nowIso}
      />
    </>
  );
}

export default function JadwalPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
          Pemeliharaan Berkala
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Jadwal Pengurasan Tandon &amp; Sumur Publik
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Agenda rutin pembersihan tandon bersama, klorinasi, dan perawatan
          sumur desa lengkap dengan pemberitahuan dampak pasokan untuk warga.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-lg bg-white" />
        }
      >
        <ScheduleSection />
      </Suspense>
    </div>
  );
}
