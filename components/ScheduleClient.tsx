"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Clock,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { MaintenanceStatusBadge } from "./StatusBadge";
import {
  createScheduleAction,
  rescheduleMaintenanceAction,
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

function getCalendarStamp(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "---" };
  const parts = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).formatToParts(date);
  return {
    day: parts.find((p) => p.type === "day")?.value ?? "--",
    month: (parts.find((p) => p.type === "month")?.value ?? "---").toUpperCase(),
  };
}

export default function ScheduleClient({
  schedules,
  sources,
  currentUser,
  nowIso,
}: {
  schedules: MaintenanceScheduleItem[];
  sources: WaterSourceWithQuality[];
  currentUser: SessionUser | null;
  nowIso: string;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");
  const [rescheduleOpenId, setRescheduleOpenId] = useState<number | null>(null);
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
      <div className="space-y-6 lg:col-span-4">
        {isPengelola ? (
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <CalendarClock className="h-4 w-4 text-[#0f4c81]" />
              <h2 className="text-sm font-bold text-slate-900">
                Tambah Jadwal Pengurasan
              </h2>
            </div>

            <form action={formAction} className="space-y-3 text-sm">
              {sources.length === 0 && (
                <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  Belum ada sumber air. Tambahkan sumber air terlebih dahulu di
                  menu{" "}
                  <Link href="/kualitas" className="font-semibold underline">
                    Kualitas Air
                  </Link>
                  .
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Sumber Air / Tandon
                </label>
                <select
                  name="waterSourceId"
                  required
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Judul Agenda
                </label>
                <input
                  name="title"
                  required
                  placeholder="Mis. Pengurasan Rutin Tandon RW 01"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#0f4c81]"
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
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Pemberitahuan Dampak ke Warga
                </label>
                <textarea
                  name="impactNotice"
                  rows={2}
                  placeholder="Contoh: Aliran ditutup pukul 08.00–11.00 WIB, mohon tampung air."
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                />
              </div>

              {formState.message && (
                <div
                  className={`rounded-md border px-3 py-2 text-xs font-medium ${
                    formState.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  {formState.message}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending || sources.length === 0}
                className="w-full cursor-pointer rounded-md bg-[#0f4c81] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0a3861] disabled:opacity-60"
              >
                {isPending ? "Menyimpan..." : "Terbitkan Jadwal"}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0f4c81]" />
              <div className="space-y-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Pemberitahuan Pengurasan Tandon
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Gunakan daftar jadwal di samping untuk mengantisipasi
                  penutupan aliran sementara saat petugas membersihkan tandon
                  atau sumur desa.
                </p>
                <Link
                  href="/masuk"
                  className="inline-block rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Masuk sebagai Pengelola
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Schedule List */}
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">
              Agenda Pemeliharaan ({filteredSchedules.length})
            </h2>

            <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {[
                { id: "ACTIVE", label: "Aktif" },
                { id: "SELESAI", label: "Selesai" },
                { id: "DIBATALKAN", label: "Dibatalkan" },
                { id: "ALL", label: "Semua" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition ${
                    statusFilter === tab.id
                      ? "bg-[#0f4c81] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSchedules.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              Tidak ada agenda pengurasan pada kategori ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredSchedules.map((sch) => {
                const stamp = getCalendarStamp(sch.scheduledDate);
                return (
                  <div key={sch.id} className="p-4 sm:px-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded border border-slate-200 bg-slate-50 text-center">
                          <span className="font-mono text-sm font-bold leading-none text-slate-900">
                            {stamp.day}
                          </span>
                          <span className="mt-0.5 text-[9px] font-bold uppercase text-[#0f4c81]">
                            {stamp.month}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                              {sch.waterSourceCode}
                            </span>
                            <span className="text-xs font-semibold text-[#0f4c81]">
                              {TASK_TYPE_LABELS[sch.taskType]}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                              <RefreshCw className="h-3 w-3" />
                              Tiap {sch.frequencyDays} hari
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-slate-900">
                            {sch.title}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {sch.waterSourceName} · {sch.waterSourceLocation}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <MaintenanceStatusBadge status={sch.status} />
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                          <Clock className="h-3 w-3" />
                          {formatDateId(sch.scheduledDate)} (
                          {formatRelativeDaysId(sch.scheduledDate, nowIso)})
                        </span>
                      </div>
                    </div>

                    {sch.impactNotice && (
                      <div className="mt-3 border-l-2 border-amber-500 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                        <strong>Info Dampak Aliran:</strong> {sch.impactNotice}
                      </div>
                    )}

                    {sch.completionNotes && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-900">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        <span>
                          <strong>Catatan:</strong> {sch.completionNotes}
                        </span>
                      </div>
                    )}

                    {isPengelola &&
                      (sch.status === "TERJADWAL" ||
                        sch.status === "BERLANGSUNG") && (
                        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                          <div className="flex flex-wrap items-center gap-2">
                            {sch.status === "TERJADWAL" && (
                              <>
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
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#0f4c81] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0a3861]"
                                  >
                                    <PlayCircle className="h-3.5 w-3.5" />
                                    Ubah ke Proses
                                  </button>
                                </form>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setRescheduleOpenId((prev) =>
                                      prev === sch.id ? null : sch.id,
                                    )
                                  }
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <CalendarPlus className="h-3.5 w-3.5" />
                                  Undur Jadwal
                                </button>
                              </>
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
                                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-[#0f4c81]"
                              />
                              <button
                                type="submit"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Selesai + Siklus Baru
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
                              <input
                                type="hidden"
                                name="completionNotes"
                                value="Jadwal dibatalkan oleh Pengelola."
                              />
                              <button
                                type="submit"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Batalkan
                              </button>
                            </form>
                          </div>

                          {rescheduleOpenId === sch.id && (
                            <form
                              action={rescheduleMaintenanceAction}
                              onSubmit={() => setRescheduleOpenId(null)}
                              className="flex flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-2.5 text-xs"
                            >
                              <input
                                type="hidden"
                                name="scheduleId"
                                value={sch.id}
                              />
                              <input
                                type="datetime-local"
                                name="newScheduledDate"
                                required
                                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs outline-none"
                              />
                              <input
                                type="text"
                                name="impactNotice"
                                placeholder="Info perubahan jadwal ke warga..."
                                className="min-w-[180px] flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs outline-none"
                              />
                              <button
                                type="submit"
                                className="cursor-pointer rounded bg-[#0f4c81] px-3 py-1 font-semibold text-white hover:bg-[#0a3861]"
                              >
                                Simpan Tanggal Baru
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
