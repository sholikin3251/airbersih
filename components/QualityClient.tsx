"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Droplets, Filter, Plus, ShieldCheck } from "lucide-react";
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
  initialSourceId,
}: {
  sources: WaterSourceWithQuality[];
  logs: QualityLogItem[];
  currentUser: SessionUser | null;
  initialSourceId?: string;
}) {
  const [selectedSourceId, setSelectedSourceId] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showAddSource, setShowAddSource] = useState(sources.length === 0);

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
    return filteredLogs.slice(0, 10).reverse();
  }, [filteredLogs]);

  return (
    <div className="space-y-6">
      {/* pH Comparison Strip */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Grafik Tren pH Pemeriksaan Terbaru
            </h2>
            <p className="text-xs text-slate-500">
              Batas aman air bersih: pH 6,5 – 8,5
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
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
            </label>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none"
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
          <p className="pt-4 text-xs text-slate-500">
            Tidak ada data pemeriksaan untuk filter yang dipilih.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <div className="flex min-w-[480px] items-end gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
              {phTrendPoints.map((pt) => {
                const clamped = Math.max(4, Math.min(10, pt.ph));
                const heightPct = Math.round(((clamped - 4) / 6) * 100);
                const barColor =
                  pt.overallStatus === "LAYAK"
                    ? "bg-emerald-600"
                    : pt.overallStatus === "PERLU_TINDAKAN"
                      ? "bg-amber-500"
                      : "bg-red-600";
                return (
                  <div
                    key={pt.id}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="font-mono text-[11px] font-bold text-slate-800">
                      {pt.ph.toFixed(1)}
                    </span>
                    <div className="flex h-24 w-full max-w-[36px] items-end rounded bg-white p-1 border border-slate-200">
                      <div
                        className={`w-full rounded-xs ${barColor}`}
                        style={{ height: `${Math.max(16, heightPct)}%` }}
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
      </section>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Form + Source Status */}
        <div className="space-y-6 lg:col-span-5">
          {isPengelola ? (
            <>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-[#0f4c81]" />
                    <h2 className="text-sm font-bold text-slate-900">
                      Catat Inspeksi Fisik Air
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddSource((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0f4c81] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {showAddSource ? "Tutup" : "Sumber Baru"}
                  </button>
                </div>

                <form action={logFormAction} className="space-y-3 text-sm">
                  {sources.length === 0 && (
                    <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      Langkah 1: Tambahkan minimal 1 sumber air pada formulir{" "}
                      <strong>Tambah Titik Sumber Air Baru</strong> di bawah ini
                      sebelum mencatat pemeriksaan.
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Sumber Air / Tandon
                    </label>
                    <select
                      name="waterSourceId"
                      required
                      defaultValue={initialSourceId ?? ""}
                      disabled={sources.length === 0}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81] disabled:bg-slate-100"
                    >
                      {sources.length === 0 ? (
                        <option value="">Belum ada sumber air</option>
                      ) : (
                        sources.map((src) => (
                          <option key={src.id} value={src.id}>
                            {src.code} — {src.name}
                          </option>
                        ))
                      )}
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
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#0f4c81]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tanggal Cek
                      </label>
                      <input
                        type="datetime-local"
                        name="checkDate"
                        className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                    />
                  </div>

                  {logState.message && (
                    <div
                      className={`rounded-md border px-3 py-2 text-xs font-medium ${
                        logState.ok
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-red-200 bg-red-50 text-red-900"
                      }`}
                    >
                      {logState.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={logPending || sources.length === 0}
                    className="w-full cursor-pointer rounded-md bg-[#0f4c81] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0a3861] disabled:opacity-60"
                  >
                    {logPending ? "Menyimpan..." : "Simpan Catatan Pemeriksaan"}
                  </button>
                </form>
              </div>

              {showAddSource && (
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <h3 className="mb-3 border-b border-slate-100 pb-2 text-sm font-bold text-slate-900">
                    Tambah Titik Sumber Air Baru
                  </h3>
                  <form action={sourceFormAction} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="code"
                        placeholder="Kode (mis. TND-06)"
                        required
                        className="rounded-md border border-slate-300 px-3 py-2 font-mono uppercase outline-none focus:border-[#0f4c81]"
                      />
                      <select
                        name="type"
                        required
                        className="rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-[#0f4c81]"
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
                      placeholder="Nama Sumber Air"
                      required
                      className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-[#0f4c81]"
                    />
                    <input
                      name="location"
                      placeholder="Alamat / Patokan Lokasi"
                      required
                      className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-[#0f4c81]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="rtRw"
                        placeholder="RT / RW"
                        required
                        className="rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-[#0f4c81]"
                      />
                      <input
                        name="capacityLiters"
                        type="number"
                        placeholder="Kapasitas (L)"
                        className="rounded-md border border-slate-300 px-3 py-2 font-mono outline-none focus:border-[#0f4c81]"
                      />
                    </div>
                    {sourceState.message && (
                      <p
                        className={`rounded-md border px-3 py-2 font-medium ${
                          sourceState.ok
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-red-200 bg-red-50 text-red-900"
                        }`}
                      >
                        {sourceState.message}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={sourcePending}
                      className="w-full cursor-pointer rounded-md bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-900 disabled:opacity-60"
                    >
                      {sourcePending ? "Menyimpan..." : "Simpan Sumber Air"}
                    </button>
                  </form>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0f4c81]" />
                <div className="space-y-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    Pencatatan Resmi oleh Pengelola PAMSIMAS
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Input log uji pH dan parameter fisik resmi hanya dibuka
                    untuk petugas <strong>Pengelola PAMSIMAS</strong>. Warga
                    dapat langsung melapor jika air di rumah mengalami
                    perubahan warna, bau, atau keruh.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href="/laporan"
                      className="rounded-md bg-[#b91c1c] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#991b1b]"
                    >
                      Laporkan Air Keruh
                    </Link>
                    <Link
                      href="/masuk"
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Masuk Pengelola
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Daftar Titik Sumber Air ({sources.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-200">
              {sources.map((src) => (
                <div
                  key={src.id}
                  className="flex items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      <span className="mr-1.5 font-mono text-slate-500">
                        {src.code}
                      </span>
                      {src.name}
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

        {/* Right column: Logs Ledger */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-sm font-bold text-slate-900">
                Buku Log Inspeksi Kualitas Air ({filteredLogs.length})
              </h2>
            </div>

            {filteredLogs.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                Belum ada catatan pemeriksaan untuk filter ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredLogs.map((log) => (
                  <div key={log.id} className="p-4 sm:px-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                            {log.waterSourceCode}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {log.waterSourceName}
                          </h3>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {formatDateTimeId(log.checkDate)} · Petugas:{" "}
                          <span className="font-medium text-slate-700">
                            {log.checkerName ?? "Tim PAMSIMAS"}
                          </span>
                        </p>
                      </div>
                      <QualityStatusBadge
                        status={log.overallStatus as QualityOverallStatus}
                      />
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-md border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs sm:grid-cols-5">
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
                        <span className="font-medium text-slate-900">
                          {CLARITY_LABELS[log.clarity]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Bau
                        </span>
                        <span className="font-medium text-slate-900">
                          {ODOR_LABELS[log.odor]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Warna
                        </span>
                        <span className="font-medium text-slate-900">
                          {COLOR_LABELS[log.color]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-500">
                          Rasa
                        </span>
                        <span className="font-medium text-slate-900">
                          {TASTE_LABELS[log.taste]}
                        </span>
                      </div>
                    </div>

                    {log.notes && (
                      <p className="mt-2 text-xs text-slate-600">
                        Catatan: {log.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
