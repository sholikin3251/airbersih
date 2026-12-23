import { Suspense } from "react";
import DatabaseBanner from "../../components/DatabaseBanner";
import QualityClient from "../../components/QualityClient";
import { getCurrentUser } from "../../lib/auth";
import {
  getQualityLogs,
  getWaterSourcesWithLatestQuality,
} from "../../lib/queries";

async function QualitySection({
  searchParams,
}: {
  searchParams: Promise<{ sourceId?: string }>;
}) {
  const [sourcesRes, logsRes, currentUser, resolvedParams] = await Promise.all([
    getWaterSourcesWithLatestQuality(),
    getQualityLogs(),
    getCurrentUser(),
    searchParams,
  ]);

  return (
    <>
      <DatabaseBanner dbState={sourcesRes.dbState} />
      <QualityClient
        sources={sourcesRes.data}
        logs={logsRes.data}
        currentUser={currentUser}
        initialSourceId={resolvedParams.sourceId}
      />
    </>
  );
}

export default function KualitasPage({
  searchParams,
}: PageProps<"/kualitas">) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
          Pemantauan Indikator Fisik
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Kualitas Air Sumur &amp; Tandon Desa
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Pencatatan berkala parameter pH, kejernihan, bau, warna, dan rasa pada
          setiap titik sumber air bersih warga.
        </p>
      </div>

      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-lg bg-white" />}
      >
        <QualitySection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
