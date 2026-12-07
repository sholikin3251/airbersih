"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import AnimatedContent from "./reactbits/AnimatedContent";
import SpotlightCard from "./reactbits/SpotlightCard";
import { MaintenanceStatusBadge } from "./StatusBadge";
import {
  createScheduleAction,
  updateScheduleStatusAction,
  type ActionState,
} from "../lib/actions";
import { formatDateId, formatRelativeDaysId } from "../lib/format";
import {
  TASK_TYPE_LABELS,
  type MaintenanceScheduleItem,
  type SessionUser,
  type WaterSourceWithQuality,
} from "../lib/types";

const INITIAL_STATE: ActionState = { ok: true, message: "" };

export default function ScheduleClient({
  schedules,
  sources,
  currentUser,
}: {
  schedules: MaintenanceScheduleItem[];
  sources: WaterSourceWithQuality[];
  currentUser: SessionUser | null;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");
  const [formState, formAction, isPending] = useActionState(
    createScheduleAction,
    INITIAL_STATE,
  );

  const isPengelola = currentUser?.role === "PENGELOLA";

  const filteredSchedules = useMemo(() => {
    return schedules.filter((sch) => {
      if (statusFilter === "ACTIVE") {
        return sch.status === "TERJADWAL" || sch.status === "BERLANGSUNG";
      }
      if (statusFilter === "ALL") return true;
      return sch.status === statusFilter;
    });
  }, [schedules, statusFilter]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Form / Info */}
      <div className="space-y-6 lg:col-span-4">
        {isPengelola ? (
          <SpotlightCard className="p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Buat Jadwal Pemeliharaan
              </h2>
            </div>

            <form action={formAction} className="space-y-3.5 text-sm">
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Judul Agenda
                </label>
                <input
                  name="title"
                  required
                  placeholder="Mis. Pengurasan Rutin Tandon RW 01"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Jenis Tugas
                  </label>
                  <select
                    name="taskType"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-600"
                  >
                    {Object.entries(TASK_TYPE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Siklus (Hari)
                  </label>
                  <input
                    type="number"
                    name="frequencyDays"
                    min="7"
                    max="365"
                    defaultValue="30"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tanggal Pelaksanaan
                </label>
                <input
                  type="datetime-local"
                  name="scheduledDate"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Pemberitahuan Dampak Aliran untuk Warga
                </label>
                <textarea
                  name="impactNotice"
                  rows={2}
                  placeholder="Contoh: Aliran ditutup sementara pukul 08.00-11.00 WIB, mohon tampung air."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>

              {formState.message && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-medium ${
                    formState.ok
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-rose-50 text-rose-800"
                  }`}
                >
                  {formState.message}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full cursor-pointer rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
              >
                {isPending ? "Menyimpan..." : "Terbitkan Jadwal"}
              </button>
            </form>
          </SpotlightCard>
        ) : (
          <SpotlightCard className="p-6">
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="space-y-2">
                <h2 className="text-base font-bold text-slate-900">
                  Informasi Jadwal untuk Warga
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Pantau jadwal pengurasan tandon bersama agar keluarga dapat
                  menampung persediaan air bersih sebelum pemadaman sementara
                  dimulai.
                </p>
                <Link
                  href="/masuk"
                  className="mt-2 inline-block rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Masuk sebagai Pengelola PAMSIMAS
                </Link>
              </div>
            </div>
          </SpotlightCard>
        )}
      </div>

      {/* Right Schedule List */}
      <div className="space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Agenda Pemeliharaan ({filteredSchedules.length})
          </h2>

          <div className="flex flex-wrap gap-1.5 rounded-full border border-slate-200 bg-white p-1 text-xs">
            {[
              { id: "ACTIVE", label: "Aktif & Terjadwal" },
              { id: "SELESAI", label: "Selesai" },
              { id: "ALL", label: "Semua" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`cursor-pointer rounded-full px-3 py-1 font-semibold transition ${
                  statusFilter === tab.id
                    ? "bg-teal-700 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredSchedules.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Tidak ada agenda pengurasan pada kategori ini.
            </div>
          ) : (
            filteredSchedules.map((sch) => (
              <AnimatedContent key={sch.id} distance={10}>
                <div className="rounded-2xl border border-cyan-900/10 bg-white p-5 shadow-xs transition hover:border-teal-600/30">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-cyan-50 px-2 py-0.5 font-mono text-xs font-bold text-cyan-800">
                          {sch.waterSourceCode}
                        </span>
                        <span className="text-xs font-semibold text-teal-700">
                          {TASK_TYPE_LABELS[sch.taskType]}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <RefreshCw className="h-3 w-3" />
                          Tiap {sch.frequencyDays} hari
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        {sch.title}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {sch.waterSourceName} · {sch.waterSourceLocation}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <MaintenanceStatusBadge status={sch.status} />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-teal-700" />
                        {formatDateId(sch.scheduledDate)} (
                        {formatRelativeDaysId(sch.scheduledDate)})
                      </span>
                    </div>
                  </div>

                  {sch.impactNotice && (
                    <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
                      <strong>Info Warga:</strong> {sch.impactNotice}
                    </div>
                  )}

                  {sch.completionNotes && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        <strong>Catatan Penyelesaian:</strong>{" "}
                        {sch.completionNotes}
                      </span>
                    </div>
                  )}

                  {isPengelola &&
                    (sch.status === "TERJADWAL" ||
                      sch.status === "BERLANGSUNG") && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                        {sch.status === "TERJADWAL" && (
                          <form action={updateScheduleStatusAction}>
                            <input
                              type="hidden"
                              name="scheduleId"
                              value={sch.id}
                            />
                            <input
                              type="hidden"
                              name="nextStatus"
                              value="BERLANGSUNG"
                            />
                            <button
                              type="submit"
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
                            >
                              <PlayCircle className="h-3.5 w-3.5" />
                              Mulai Pengerjaan
                            </button>
                          </form>
                        )}

                        <form
                          action={updateScheduleStatusAction}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input
                            type="hidden"
                            name="scheduleId"
                            value={sch.id}
                          />
                          <input
                            type="hidden"
                            name="nextStatus"
                            value="SELESAI"
                          />
                          <input
                            type="hidden"
                            name="scheduleNextCycle"
                            value="true"
                          />
                          <input
                            type="text"
                            name="completionNotes"
                            placeholder="Catatan hasil pengurasan..."
                            className="rounded-full border border-slate-200 px-3 py-1 text-xs outline-none focus:border-teal-600"
                          />
                          <button
                            type="submit"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Selesai + Jadwal Berikutnya
                          </button>
                        </form>

                        <form action={updateScheduleStatusAction}>
                          <input
                            type="hidden"
                            name="scheduleId"
                            value={sch.id}
                          />
                          <input
                            type="hidden"
                            name="nextStatus"
                            value="DIBATALKAN"
                          />
                          <button
                            type="submit"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Batalkan
                          </button>
                        </form>
                      </div>
                    )}
                </div>
              </AnimatedContent>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
