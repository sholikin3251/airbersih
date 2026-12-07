import type {
  IssueSeverity,
  MaintenanceStatus,
  QualityOverallStatus,
  ReportStatus,
  WaterSourceStatus,
} from "../lib/types";
import {
  MAINTENANCE_STATUS_LABELS,
  OVERALL_QUALITY_LABELS,
  REPORT_STATUS_LABELS,
  SEVERITY_LABELS,
  SOURCE_STATUS_LABELS,
} from "../lib/types";

const BADGE_BASE =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight border";

export function SourceStatusBadge({ status }: { status: WaterSourceStatus }) {
  const styles: Record<WaterSourceStatus, string> = {
    LAYAK: "bg-emerald-50 text-emerald-700 border-emerald-200",
    WASPADA: "bg-amber-50 text-amber-800 border-amber-200",
    TERKENDALA: "bg-rose-50 text-rose-700 border-rose-200",
    PEMELIHARAAN: "bg-sky-50 text-sky-700 border-sky-200",
  };
  const dot: Record<WaterSourceStatus, string> = {
    LAYAK: "bg-emerald-500",
    WASPADA: "bg-amber-500",
    TERKENDALA: "bg-rose-500",
    PEMELIHARAAN: "bg-sky-500",
  };
  return (
    <span className={`${BADGE_BASE} ${styles[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status]}`} />
      {SOURCE_STATUS_LABELS[status]}
    </span>
  );
}

export function QualityStatusBadge({
  status,
}: {
  status: QualityOverallStatus;
}) {
  const styles: Record<QualityOverallStatus, string> = {
    LAYAK: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PERLU_TINDAKAN: "bg-amber-50 text-amber-800 border-amber-200",
    TIDAK_LAYAK: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span className={`${BADGE_BASE} ${styles[status]}`}>
      {OVERALL_QUALITY_LABELS[status]}
    </span>
  );
}

export function MaintenanceStatusBadge({
  status,
}: {
  status: MaintenanceStatus;
}) {
  const styles: Record<MaintenanceStatus, string> = {
    TERJADWAL: "bg-cyan-50 text-cyan-800 border-cyan-200",
    BERLANGSUNG: "bg-amber-50 text-amber-800 border-amber-200",
    SELESAI: "bg-emerald-50 text-emerald-700 border-emerald-200",
    DIBATALKAN: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span className={`${BADGE_BASE} ${styles[status]}`}>
      {MAINTENANCE_STATUS_LABELS[status]}
    </span>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const styles: Record<ReportStatus, string> = {
    MENUNGGU: "bg-amber-50 text-amber-800 border-amber-200",
    DIPROSES: "bg-sky-50 text-sky-700 border-sky-200",
    SELESAI: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <span className={`${BADGE_BASE} ${styles[status]}`}>
      {REPORT_STATUS_LABELS[status]}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: IssueSeverity }) {
  const styles: Record<IssueSeverity, string> = {
    RENDAH: "bg-slate-100 text-slate-700 border-slate-200",
    SEDANG: "bg-amber-50 text-amber-800 border-amber-200",
    DARURAT: "bg-rose-100 text-rose-800 border-rose-300",
  };
  return (
    <span className={`${BADGE_BASE} ${styles[severity]}`}>
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
