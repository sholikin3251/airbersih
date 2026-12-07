import { Suspense } from "react";
import BlurText from "../../components/reactbits/BlurText";
import DatabaseBanner from "../../components/DatabaseBanner";
import QualityClient from "../../components/QualityClient";
import { getCurrentUser } from "../../lib/auth";
import {
  getQualityLogs,
  getWaterSourcesWithLatestQuality,
} from "../../lib/queries";

async function QualitySection() {
  const [sourcesRes, logsRes, currentUser] = await Promise.all([
    getWaterSourcesWithLatestQuality(),
    getQualityLogs(),
    getCurrentUser(),
  ]);

  return (
    <>
      <DatabaseBanner dbState={sourcesRes.dbState} />
      <QualityClient
        sources={sourcesRes.data}
        logs={logsRes.data}
        currentUser={currentUser}
      />
    </>
  );
}

export default function KualitasPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Pemantauan Indikator Fisik
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          <BlurText text="Kualitas Air Sumur & Tandon Desa" />
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Pencatatan berkala parameter pH, kejernihan, bau, warna, dan rasa pada
          setiap titik sumber air bersih warga.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
        }
      >
        <QualitySection />
      </Suspense>
    </div>
  );
}
