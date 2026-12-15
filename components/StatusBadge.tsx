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
  "inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-semibold tracking-tight border whitespace-nowrap";

export function SourceStatusBadge({ status }: { status: WaterSourceStatus }) {
  const styles: Record<WaterSourceStatus, string> = {
    LAYAK: "bg-emerald-50 text-emerald-800 border-emerald-200",
    WASPADA: "bg-amber-50 text-amber-800 border-amber-200",
    TERKENDALA: "bg-red-50 text-red-800 border-red-200",
    PEMELIHARAAN: "bg-slate-100 text-slate-700 border-slate-300",
  };
  const dot: Record<WaterSourceStatus, string> = {
    LAYAK: "bg-emerald-600",
    WASPADA: "bg-amber-600",
    TERKENDALA: "bg-red-600",
    PEMELIHARAAN: "bg-slate-500",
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
    LAYAK: "bg-emerald-50 text-emerald-800 border-emerald-200",
    PERLU_TINDAKAN: "bg-amber-50 text-amber-800 border-amber-200",
    TIDAK_LAYAK: "bg-red-50 text-red-800 border-red-200",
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
    TERJADWAL: "bg-blue-50 text-blue-800 border-blue-200",
    BERLANGSUNG: "bg-amber-50 text-amber-800 border-amber-200",
    SELESAI: "bg-emerald-50 text-emerald-800 border-emerald-200",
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
    DIPROSES: "bg-blue-50 text-blue-800 border-blue-200",
    SELESAI: "bg-emerald-50 text-emerald-800 border-emerald-200",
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
    DARURAT: "bg-red-100 text-red-900 border-red-300",
  };
  return (
    <span className={`${BADGE_BASE} ${styles[severity]}`}>
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
