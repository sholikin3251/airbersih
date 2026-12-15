import { Suspense } from "react";
import DatabaseBanner from "../../components/DatabaseBanner";
import OutageReportClient from "../../components/OutageReportClient";
import { getCurrentUser } from "../../lib/auth";
import {
  getOutageReports,
  getWaterSourcesWithLatestQuality,
} from "../../lib/queries";

async function ReportsSection() {
  const [reportsRes, sourcesRes, currentUser] = await Promise.all([
    getOutageReports(),
    getWaterSourcesWithLatestQuality(),
    getCurrentUser(),
  ]);

  return (
    <>
      <DatabaseBanner dbState={reportsRes.dbState} />
      <OutageReportClient
        reports={reportsRes.data}
        sources={sourcesRes.data}
        currentUser={currentUser}
      />
    </>
  );
}

export default function LaporanPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-red-700">
          Pengaduan Pasokan &amp; Kejernihan
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Pelaporan Kendala Air Mati atau Keruh
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Laporkan gangguan aliran air PAM/sumur, kebocoran pipa, atau kondisi
          air keruh/berbau agar segera ditangani oleh tim Pengelola PAMSIMAS.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-lg bg-white" />
        }
      >
        <ReportsSection />
      </Suspense>
    </div>
  );
}
