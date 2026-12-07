import { Suspense } from "react";
import BlurText from "../../components/reactbits/BlurText";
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
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
          Pengaduan Pasokan &amp; Kejernihan
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          <BlurText text="Pelaporan Kendala Air Mati atau Keruh" />
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Laporkan gangguan aliran air PAM/sumur, kebocoran pipa, atau kondisi
          air keruh/berbau agar segera ditangani oleh tim Pengelola PAMSIMAS.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
        }
      >
        <ReportsSection />
      </Suspense>
    </div>
  );
}
