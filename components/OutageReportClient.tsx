"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Send,
  Wrench,
} from "lucide-react";
import AnimatedContent from "./reactbits/AnimatedContent";
import SpotlightCard from "./reactbits/SpotlightCard";
import { ReportStatusBadge, SeverityBadge } from "./StatusBadge";
import {
  createOutageReportAction,
  updateOutageReportStatusAction,
  type ActionState,
} from "../lib/actions";
import { formatDateTimeId } from "../lib/format";
import {
  ISSUE_TYPE_LABELS,
  SEVERITY_LABELS,
  type OutageReportItem,
  type SessionUser,
  type WaterSourceWithQuality,
} from "../lib/types";

const INITIAL_STATE: ActionState = { ok: true, message: "" };

export default function OutageReportClient({
  reports,
  sources,
  currentUser,
}: {
  reports: OutageReportItem[];
  sources: WaterSourceWithQuality[];
  currentUser: SessionUser | null;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [formState, formAction, isPending] = useActionState(
    createOutageReportAction,
    INITIAL_STATE,
  );

  const isPengelola = currentUser?.role === "PENGELOLA";

  const filteredReports = useMemo(() => {
    if (statusFilter === "ALL") return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Pelaporan */}
      <div className="lg:col-span-5">
        <SpotlightCard
          className="p-5 sm:p-6"
          spotlightColor="rgba(244, 63, 94, 0.12)"
        >
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Form Laporan Kendala Air
            </h2>
          </div>

          <form action={formAction} className="space-y-3.5 text-sm">
            {!currentUser && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Pelapor
                </label>
                <input
                  name="reporterName"
                  required
                  placeholder="Nama lengkap warga"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sumber Air / Jalur Terdampak (Opsional)
              </label>
              <select
                name="waterSourceId"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
              >
                <option value="">-- Tidak yakin / Jalur Umum --</option>
                {sources.map((src) => (
                  <option key={src.id} value={src.id}>
                    {src.code} — {src.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Lokasi Detail (RT/RW &amp; Patokan)
              </label>
              <input
                name="locationDetail"
                required
                defaultValue={currentUser?.rtRw ?? ""}
                placeholder="Contoh: Gang Mawar RT 03 / RW 01 depan warung"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Jenis Kendala
                </label>
                <select
                  name="issueType"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-600"
                >
                  {Object.entries(ISSUE_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tingkat Urgensi
                </label>
                <select
                  name="severity"
                  defaultValue="SEDANG"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-600"
                >
                  {Object.entries(SEVERITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kronologi / Kondisi Air
              </label>
              <textarea
                name="description"
                rows={3}
                required
                placeholder="Jelaskan sejak kapan air mati/keruh/berbau dan perkiraan jumlah rumah terdampak..."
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
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {isPending ? "Mengirim Laporan..." : "Kirim Laporan Kendala"}
            </button>
          </form>
        </SpotlightCard>
      </div>

      {/* Daftar Laporan & Tindak Lanjut */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            Pantau Status Laporan ({filteredReports.length})
          </h2>

          <div className="flex flex-wrap gap-1.5 rounded-full border border-slate-200 bg-white p-1 text-xs">
            {[
              { id: "ALL", label: "Semua" },
              { id: "MENUNGGU", label: "Menunggu" },
              { id: "DIPROSES", label: "Diproses" },
              { id: "SELESAI", label: "Selesai" },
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
          {filteredReports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Belum ada laporan dengan status ini.
            </div>
          ) : (
            filteredReports.map((rep) => (
              <AnimatedContent key={rep.id} distance={10}>
                <div className="rounded-2xl border border-cyan-900/10 bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {ISSUE_TYPE_LABELS[rep.issueType]}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-teal-700" />
                        {rep.locationDetail}
                        {rep.waterSourceName
                          ? ` · ${rep.waterSourceName}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={rep.severity} />
                      <ReportStatusBadge status={rep.status} />
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {rep.description}
                  </p>

                  <p className="mt-2 text-[11px] text-slate-500">
                    Pelapor: <strong>{rep.reporterName}</strong> ·{" "}
                    {formatDateTimeId(rep.createdAt)}
                  </p>

                  {rep.resolutionNotes && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-950">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                      <div>
                        <p className="font-semibold">
                          Tindak Lanjut Pengelola (
                          {rep.handlerName ?? "Tim PAMSIMAS"}):
                        </p>
                        <p className="mt-0.5">{rep.resolutionNotes}</p>
                      </div>
                    </div>
                  )}

                  {isPengelola && rep.status !== "SELESAI" && (
                    <form
                      action={updateOutageReportStatusAction}
                      className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3"
                    >
                      <input type="hidden" name="reportId" value={rep.id} />
                      <select
                        name="status"
                        defaultValue={
                          rep.status === "MENUNGGU" ? "DIPROSES" : "SELESAI"
                        }
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none"
                      >
                        <option value="DIPROSES">Tandai Diproses</option>
                        <option value="SELESAI">Tandai Selesai</option>
                      </select>
                      <input
                        type="text"
                        name="resolutionNotes"
                        placeholder="Catatan perbaikan untuk warga..."
                        className="min-w-[200px] flex-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-teal-600"
                      />
                      <button
                        type="submit"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        Perbarui
                      </button>
                    </form>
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
