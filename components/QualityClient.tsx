"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Droplets,
  Filter,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import AnimatedContent from "./reactbits/AnimatedContent";
import SpotlightCard from "./reactbits/SpotlightCard";
import { QualityStatusBadge, SourceStatusBadge } from "./StatusBadge";
import {
  createQualityLogAction,
  createWaterSourceAction,
  type ActionState,
} from "../lib/actions";
import { formatDateTimeId } from "../lib/format";
import {
  CLARITY_LABELS,
  COLOR_LABELS,
  ODOR_LABELS,
  SOURCE_TYPE_LABELS,
  TASTE_LABELS,
  type QualityLogItem,
  type QualityOverallStatus,
  type SessionUser,
  type WaterSourceWithQuality,
} from "../lib/types";

const INITIAL_STATE: ActionState = { ok: true, message: "" };

export default function QualityClient({
  sources,
  logs,
  currentUser,
}: {
  sources: WaterSourceWithQuality[];
  logs: QualityLogItem[];
  currentUser: SessionUser | null;
}) {
  const [selectedSourceId, setSelectedSourceId] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showAddSource, setShowAddSource] = useState(false);

  const [logState, logFormAction, logPending] = useActionState(
    createQualityLogAction,
    INITIAL_STATE,
  );
  const [sourceState, sourceFormAction, sourcePending] = useActionState(
    createWaterSourceAction,
    INITIAL_STATE,
  );

  const isPengelola = currentUser?.role === "PENGELOLA";

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (
        selectedSourceId !== "ALL" &&
        String(log.waterSourceId) !== selectedSourceId
      ) {
        return false;
      }
      if (statusFilter !== "ALL" && log.overallStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [logs, selectedSourceId, statusFilter]);

  const phTrendPoints = useMemo(() => {
    const subset = filteredLogs.slice(0, 10).reverse();
    return subset;
  }, [filteredLogs]);

  return (
    <div className="space-y-8">
      {/* Mini pH & Clarity Visual Chart */}
      <AnimatedContent>
        <SpotlightCard className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Grafik Tren pH Pemeriksaan Terbaru
              </h2>
              <p className="text-xs text-slate-500">
                Rentang aman air bersih berada di pH 6,5 – 8,5 (garis hijau
                putus-putus).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                <Filter className="h-3.5 w-3.5 text-teal-700" />
                <select
                  value={selectedSourceId}
                  onChange={(e) => setSelectedSourceId(e.target.value)}
                  className="bg-transparent font-medium text-slate-700 outline-none"
                  aria-label="Filter sumber air"
                >
                  <option value="ALL">Semua Sumber Air</option>
                  {sources.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none"
                aria-label="Filter status kelayakan"
              >
                <option value="ALL">Semua Status</option>
                <option value="LAYAK">Layak</option>
                <option value="PERLU_TINDAKAN">Perlu Tindakan</option>
                <option value="TIDAK_LAYAK">Tidak Layak</option>
              </select>
            </div>
          </div>

          {phTrendPoints.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              Tidak ada data log untuk filter yang dipilih.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <div className="flex min-w-[480px] items-end gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                {phTrendPoints.map((pt) => {
                  const clamped = Math.max(4, Math.min(10, pt.ph));
                  const heightPct = Math.round(((clamped - 4) / 6) * 100);
                  const barColor =
                    pt.overallStatus === "LAYAK"
                      ? "bg-emerald-500"
                      : pt.overallStatus === "PERLU_TINDAKAN"
                        ? "bg-amber-500"
                        : "bg-rose-500";
                  return (
                    <div
                      key={pt.id}
                      className="flex flex-1 flex-col items-center gap-1.5"
                    >
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {pt.ph.toFixed(1)}
                      </span>
                      <div className="relative flex h-28 w-full max-w-[44px] items-end justify-center rounded-lg bg-white p-1 shadow-inner">
                        <div
                          className={`w-full rounded-md transition-all ${barColor}`}
                          style={{ height: `${Math.max(18, heightPct)}%` }}
                          title={`${pt.waterSourceName}: pH ${pt.ph}`}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-slate-600">
                        {pt.waterSourceCode}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </SpotlightCard>
      </AnimatedContent>

      {/* Main Split: Pengelola Form vs Logs List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {isPengelola ? (
            <>
              <SpotlightCard className="p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-teal-700" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Catat Inspeksi Indikator Fisik
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddSource((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    {showAddSource ? "Tutup Sumber Baru" : "Tambah Sumber Air"}
                  </button>
                </div>

                <form action={logFormAction} className="space-y-3.5 text-sm">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Sumber Air / Tandon
                    </label>
                    <select
                      name="waterSourceId"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                    >
                      {sources.map((src) => (
                        <option key={src.id} value={src.id}>
                          {src.code} — {src.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Nilai pH (0–14)
                      </label>
                      <input
                        type="number"
                        name="ph"
                        step="0.1"
                        min="0"
                        max="14"
                        defaultValue="7.0"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-teal-600"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tanggal Pemeriksaan
                      </label>
                      <input
                        type="datetime-local"
                        name="checkDate"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Kejernihan
                      </label>
                      <select
                        name="clarity"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                      >
                        {Object.entries(CLARITY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Bau Air
                      </label>
                      <select
                        name="odor"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                      >
                        {Object.entries(ODOR_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Warna Air
                      </label>
                      <select
                        name="color"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                      >
                        {Object.entries(COLOR_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Rasa Air
                      </label>
                      <select
                        name="taste"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                      >
                        {Object.entries(TASTE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Catatan Lapangan
                    </label>
                    <textarea
                      name="notes"
                      rows={2}
                      placeholder="Contoh: Kondisi pasca hujan, klorinasi normal..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                    />
                  </div>

                  {logState.message && (
                    <div
                      className={`rounded-xl px-3 py-2 text-xs font-medium ${logState.ok
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-rose-50 text-rose-800"
                        }`}
                    >
                      {logState.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={logPending}
                    className="w-full cursor-pointer rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
                  >
                    {logPending ? "Menyimpan..." : "Simpan Catatan Pemeriksaan"}
                  </button>
                </form>
              </SpotlightCard>

              {showAddSource && (
                <SpotlightCard className="p-5 sm:p-6">
                  <h3 className="mb-3 text-base font-bold text-slate-900">
                    Daftarkan Sumber Air / Tandon Baru
                  </h3>
                  <form action={sourceFormAction} className="space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="code"
                        placeholder="Kode (mis. TND-06)"
                        required
                        className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase outline-none focus:border-teal-600"
                      />
                      <select
                        name="type"
                        required
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                      >
                        {Object.entries(SOURCE_TYPE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      name="name"
                      placeholder="Nama Sumber Air (mis. Tandon Baru RW 04)"
                      required
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                    />
                    <input
                      name="location"
                      placeholder="Alamat / Patokan Lokasi"
                      required
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="rtRw"
                        placeholder="Wilayah (mis. RT 03 / RW 04)"
                        required
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                      />
                      <input
                        name="capacityLiters"
                        type="number"
                        placeholder="Kapasitas (liter)"
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                      />
                    </div>
                    {sourceState.message && (
                      <p
                        className={`rounded-xl px-3 py-2 text-xs font-medium ${sourceState.ok
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-rose-50 text-rose-800"
                          }`}
                      >
                        {sourceState.message}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={sourcePending}
                      className="w-full cursor-pointer rounded-xl bg-cyan-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:opacity-60"
                    >
                      {sourcePending ? "Menyimpan..." : "Tambahkan Sumber Air"}
                    </button>
                  </form>
                </SpotlightCard>
              )}
            </>
          ) : (
            <SpotlightCard className="p-6">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div className="space-y-2">
                  <h2 className="text-base font-bold text-slate-900">
                    Pencatatan Resmi oleh Pengelola PAMSIMAS
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Untuk menjaga validitas data uji pH dan indikator fisik air
                    desa, pencatatan log inspeksi hanya dapat dilakukan oleh akun{" "}
                    <strong>Pengelola PAMSIMAS</strong>.
                  </p>
                  <p className="text-xs text-slate-600">
                    Jika air di rumah Anda terasa keruh, berbau, atau berubah
                    warna, segera kirim laporan ke petugas.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Link
                      href="/laporan"
                      className="rounded-full bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Laporkan Air Keruh
                    </Link>
                    <Link
                      href="/masuk"
                      className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Masuk Pengelola
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          )}

          {/* Ringkasan status sumber air */}
          <div className="rounded-2xl border border-cyan-900/10 bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-sm font-bold text-slate-900">
              Status Terkini Titik Sumber Air ({sources.length})
            </h3>
            <div className="space-y-2.5">
              {sources.map((src) => (
                <div
                  key={src.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {src.code} — {src.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {src.rtRw}
                    </p>
                  </div>
                  <SourceStatusBadge status={src.status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Logs History */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Riwayat Inspeksi Fisik Air ({filteredLogs.length})
            </h2>
          </div>

          <div className="space-y-3">
            {filteredLogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Belum ada riwayat pemeriksaan untuk filter ini.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <AnimatedContent key={log.id} distance={10}>
                  <div className="rounded-2xl border border-cyan-900/10 bg-white p-4 shadow-xs transition hover:border-teal-600/30 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-teal-50 px-2 py-0.5 font-mono text-xs font-bold text-teal-800">
                            {log.waterSourceCode}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {log.waterSourceName}
                          </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Diperiksa {formatDateTimeId(log.checkDate)} · Petugas:{" "}
                          <span className="font-medium text-slate-700">
                            {log.checkerName ?? "Tim PAMSIMAS"}
                          </span>
                        </p>
                      </div>
                      <QualityStatusBadge
                        status={log.overallStatus as QualityOverallStatus}
                      />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-5">
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          pH
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          {log.ph.toFixed(1)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Kejernihan
                        </span>
                        <span className="font-semibold text-slate-900">
                          {CLARITY_LABELS[log.clarity]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Bau
                        </span>
                        <span className="font-semibold text-slate-900">
                          {ODOR_LABELS[log.odor]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Warna
                        </span>
                        <span className="font-semibold text-slate-900">
                          {COLOR_LABELS[log.color]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Rasa
                        </span>
                        <span className="font-semibold text-slate-900">
                          {TASTE_LABELS[log.taste]}
                        </span>
                      </div>
                    </div>

                    {log.notes && (
                      <p className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                        {log.notes}
                      </p>
                    )}
                  </div>
                </AnimatedContent>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
