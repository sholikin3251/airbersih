import { Suspense } from "react";
import DatabaseBanner from "../../components/DatabaseBanner";
import WargaClient from "../../components/WargaClient";
import { getCurrentUser } from "../../lib/auth";
import { getRegisteredWargaUsers } from "../../lib/queries";

async function WargaSection() {
  const [currentUser, wargaRes] = await Promise.all([
    getCurrentUser(),
    getRegisteredWargaUsers(),
  ]);

  return (
    <>
      <DatabaseBanner dbState={wargaRes.dbState} />
      <WargaClient
        wargaList={currentUser?.role === "PENGELOLA" ? wargaRes.data : []}
        currentUser={currentUser}
      />
    </>
  );
}

export default function WargaPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
          Administrasi Pengguna Desa
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Pendaftaran &amp; Daftar Akun Warga
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Pengelola PAMSIMAS mendaftarkan akun warga per RT/RW agar warga dapat
          masuk, memantau kondisi air, dan melaporkan kendala pasokan.
        </p>
      </div>

      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-lg bg-white" />}
      >
        <WargaSection />
      </Suspense>
    </div>
  );
}
