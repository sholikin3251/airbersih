"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Info,
  MapPin,
  Send,
  Wrench,
} from "lucide-react";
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
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [formState, formAction, isPending] = useActionState(
    createOutageReportAction,
    INITIAL_STATE,
  );

  const isPengelola = currentUser?.role === "PENGELOLA";

  const filteredReports = useMemo(() => {
    if (statusFilter === "MINE" && currentUser) {
      return reports.filter((r) => r.reporterId === currentUser.id);
    }
    if (statusFilter === "ALL") return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter, currentUser]);

  const activeSimilarReports = useMemo(() => {
    if (!selectedSourceId) return [];
    const id = Number.parseInt(selectedSourceId, 10);
    return reports.filter(
      (r) => r.waterSourceId === id && r.status !== "SELESAI",
    );
  }, [reports, selectedSourceId]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Pelaporan */}
      <div className="lg:col-span-5">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <AlertTriangle className="h-4 w-4 text-red-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Formulir Laporan Kendala Pasokan
            </h2>
          </div>

          {!currentUser ? (
            <div className="space-y-3 text-xs text-slate-600">
              <p className="leading-relaxed">
                Hanya warga yang sudah terdaftar oleh{" "}
                <strong>Pengelola PAMSIMAS</strong> yang dapat mengirim laporan
                kendala air agar setiap keluhan terdata per RT/RW dan dapat
                ditindaklanjuti.
              </p>
              <Link
                href="/masuk"
                className="inline-flex w-full items-center justify-center rounded-md bg-[#0f4c81] px-4 py-2 font-semibold text-white transition hover:bg-[#0a3861]"
              >
                Masuk dengan Akun Warga
              </Link>
              <p className="text-[11px] text-slate-500">
                Belum punya akun? Hubungi Pengelola PAMSIMAS desa untuk
                didaftarkan.
              </p>
            </div>
          ) : (
            <form action={formAction} className="space-y-3 text-sm">
              <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                Pelapor aktif:{" "}
                <strong className="text-slate-900">{currentUser.name}</strong>
                {currentUser.rtRw ? ` (${currentUser.rtRw})` : ""}
              </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sumber Air / Jalur Terdampak (Opsional)
              </label>
              <select
                name="waterSourceId"
                value={selectedSourceId}
                onChange={(e) => setSelectedSourceId(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
              >
                <option value="">-- Tidak yakin / Jalur Umum --</option>
                {sources.map((src) => (
                  <option key={src.id} value={String(src.id)}>
                    {src.code} — {src.name}
                  </option>
                ))}
              </select>
            </div>

            {activeSimilarReports.length > 0 && (
              <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">
                    Sudah ada {activeSimilarReports.length} laporan aktif untuk
                    sumber air ini (
                    {activeSimilarReports
                      .slice(0, 2)
                      .map((r) => `#LP-${String(r.id).padStart(3, "0")}`)
                      .join(", ")}
                    ).
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-900">
                    Anda dapat memantau antrean di samping atau tetap mengirim
                    laporan jika lokasi gangguan di rumah Anda berbeda.
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Lokasi Detail (RT/RW &amp; Patokan)
              </label>
              <input
                name="locationDetail"
                required
                defaultValue={currentUser?.rtRw ?? ""}
                placeholder="Contoh: Gang Mawar RT 03 / RW 01 depan warung"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0f4c81]"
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
                placeholder="Jelaskan sejak kapan air mati/keruh/berbau dan perkiraan rumah terdampak..."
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
              disabled={isPending}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#b91c1c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {isPending ? "Mengirim..." : "Kirim Laporan Kendala"}
            </button>
          </form>
          )}

          <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            Menunggu perbaikan?{" "}
            <Link
              href="/edukasi"
              className="font-semibold text-[#0f4c81] hover:underline"
            >
              Baca tips filtrasi air sementara di rumah →
            </Link>
          </div>
        </div>
      </div>

      {/* Daftar Laporan */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">
              Antrean &amp; Status Laporan ({filteredReports.length})
            </h2>

            <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {[
                { id: "ALL", label: "Semua" },
                ...(currentUser ? [{ id: "MINE", label: "Laporan Saya" }] : []),
                { id: "MENUNGGU", label: "Menunggu" },
                { id: "DIPROSES", label: "Diproses" },
                { id: "SELESAI", label: "Selesai" },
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

          {filteredReports.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              Belum ada laporan dengan status ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredReports.map((rep) => {
                const leftAccent =
                  rep.severity === "DARURAT"
                    ? "border-l-red-600"
                    : rep.severity === "SEDANG"
                      ? "border-l-amber-500"
                      : "border-l-slate-300";
                return (
                  <div
                    key={rep.id}
                    className={`border-l-4 p-4 sm:px-5 ${leftAccent}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            #LP-{String(rep.id).padStart(3, "0")}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {ISSUE_TYPE_LABELS[rep.issueType]}
                          </h3>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3 text-[#0f4c81]" />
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

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                      {rep.description}
                    </p>

                    <p className="mt-2 text-[11px] text-slate-500">
                      Pelapor: <strong>{rep.reporterName}</strong> ·{" "}
                      {formatDateTimeId(rep.createdAt)}
                    </p>

                    {rep.resolutionNotes && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        <div>
                          <span className="font-semibold">
                            Tindak Lanjut ({rep.handlerName ?? "Tim PAMSIMAS"}):{" "}
                          </span>
                          <span>{rep.resolutionNotes}</span>
                        </div>
                      </div>
                    )}

                    {isPengelola && rep.status === "SELESAI" && (
                      <div className="mt-2.5 flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <Droplets className="h-3.5 w-3.5 text-[#0f4c81]" />
                          Perbaikan selesai — perbarui hasil cek kualitas air?
                        </span>
                        <Link
                          href={
                            rep.waterSourceId
                              ? `/kualitas?sourceId=${rep.waterSourceId}`
                              : "/kualitas"
                          }
                          className="inline-flex items-center gap-1 font-semibold text-[#0f4c81] hover:underline"
                        >
                          Catat QualityLog
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    )}

                    {isPengelola && rep.status !== "SELESAI" && (
                      <form
                        action={updateOutageReportStatusAction}
                        className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3"
                      >
                        <input type="hidden" name="reportId" value={rep.id} />
                        <select
                          name="status"
                          defaultValue={
                            rep.status === "MENUNGGU" ? "DIPROSES" : "SELESAI"
                          }
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none"
                        >
                          {rep.status === "MENUNGGU" && (
                            <option value="DIPROSES">Diproses</option>
                          )}
                          <option value="SELESAI">Selesai</option>
                        </select>
                        <input
                          type="text"
                          name="resolutionNotes"
                          placeholder="Catatan penanganan untuk warga..."
                          className="min-w-[180px] flex-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-[#0f4c81]"
                        />
                        <button
                          type="submit"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#0f4c81] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0a3861]"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Simpan
                        </button>
                      </form>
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
