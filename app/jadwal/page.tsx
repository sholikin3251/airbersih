import { Suspense } from "react";
import BlurText from "../../components/reactbits/BlurText";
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

  return (
    <>
      <DatabaseBanner dbState={schedulesRes.dbState} />
      <ScheduleClient
        schedules={schedulesRes.data}
        sources={sourcesRes.data}
        currentUser={currentUser}
      />
    </>
  );
}

export default function JadwalPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Pemeliharaan Berkala
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          <BlurText text="Jadwal Pengurasan Tandon & Sumur Publik" />
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Agenda rutin pembersihan tandon bersama, klorinasi, dan perawatan
          sumur desa lengkap dengan pemberitahuan dampak pasokan untuk warga.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
        }
      >
        <ScheduleSection />
      </Suspense>
    </div>
  );
}
