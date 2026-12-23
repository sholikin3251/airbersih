export type UserRole = "PENGELOLA" | "WARGA";

export type WaterSourceType =
    | "SUMUR_WARGA"
    | "SUMUR_PUBLIK"
    | "TANDON_BERSAMA"
    | "PAM_DESA";

export type WaterSourceStatus =
    | "LAYAK"
    | "WASPADA"
    | "TERKENDALA"
    | "PEMELIHARAAN";

export type ClarityLevel = "JERNIH" | "AGAK_KERUH" | "KERUH";

export type OdorLevel =
    | "TIDAK_BERBAU"
    | "BAU_KLORIN"
    | "BAU_TANAH"
    | "BAU_BESI"
    | "BAU_MENYENGAT";

export type ColorLevel =
    | "BENING"
    | "KEKUNINGAN"
    | "KECOKLATAN"
    | "KEHIJAUAN";

export type TasteLevel =
    | "NORMAL"
    | "HAMBAR"
    | "PAHIT_ASAM"
    | "BERASA_LOGAM";

export type QualityOverallStatus =
    | "LAYAK"
    | "PERLU_TINDAKAN"
    | "TIDAK_LAYAK";

export type MaintenanceTaskType =
    | "PENGURASAN_TANDON"
    | "PEMBERSIHAN_SUMUR"
    | "KLORINASI"
    | "PERBAIKAN_PIPA";

export type MaintenanceStatus =
    | "TERJADWAL"
    | "BERLANGSUNG"
    | "SELESAI"
    | "DIBATALKAN";

export type IssueType =
    | "AIR_MATI"
    | "AIR_KERUH"
    | "BAU_WARNA"
    | "KEBOCORAN_PIPA"
    | "TEKANAN_LEMAH"
    | "LAINNYA";

export type IssueSeverity = "RENDAH" | "SEDANG" | "DARURAT";

export type ReportStatus = "MENUNGGU" | "DIPROSES" | "SELESAI";

export interface SessionUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    rtRw: string | null;
}

export interface WargaAccountItem {
    id: number;
    name: string;
    email: string;
    rtRw: string | null;
    phone: string | null;
    createdAt: string;
}

export interface WaterSourceWithQuality {
    id: number;
    code: string;
    name: string;
    type: WaterSourceType;
    location: string;
    rtRw: string;
    capacityLiters: number | null;
    status: WaterSourceStatus;
    createdAt: string;
    latestQuality: {
        id: number;
        ph: number;
        clarity: ClarityLevel;
        odor: OdorLevel;
        color: ColorLevel;
        taste: TasteLevel;
        overallStatus: QualityOverallStatus;
        notes: string | null;
        checkDate: string;
        checkerName: string | null;
    } | null;
}

export interface QualityLogItem {
    id: number;
    waterSourceId: number;
    waterSourceName: string;
    waterSourceCode: string;
    waterSourceType: WaterSourceType;
    checkedById: number | null;
    checkerName: string | null;
    ph: number;
    clarity: ClarityLevel;
    odor: OdorLevel;
    color: ColorLevel;
    taste: TasteLevel;
    overallStatus: QualityOverallStatus;
    notes: string | null;
    checkDate: string;
    createdAt: string;
}

export interface MaintenanceScheduleItem {
    id: number;
    waterSourceId: number;
    waterSourceName: string;
    waterSourceCode: string;
    waterSourceLocation: string;
    assignedToId: number | null;
    assigneeName: string | null;
    title: string;
    taskType: MaintenanceTaskType;
    scheduledDate: string;
    frequencyDays: number;
    status: MaintenanceStatus;
    impactNotice: string | null;
    completionNotes: string | null;
    completedAt: string | null;
    createdAt: string;
}

export interface OutageReportItem {
    id: number;
    waterSourceId: number | null;
    waterSourceName: string | null;
    reporterId: number | null;
    reporterName: string;
    locationDetail: string;
    issueType: IssueType;
    severity: IssueSeverity;
    description: string;
    status: ReportStatus;
    resolutionNotes: string | null;
    handledById: number | null;
    handlerName: string | null;
    resolvedAt: string | null;
    createdAt: string;
}

export const SOURCE_TYPE_LABELS: Record<WaterSourceType, string> = {
    SUMUR_WARGA: "Sumur Warga",
    SUMUR_PUBLIK: "Sumur Publik",
    TANDON_BERSAMA: "Tandon Bersama",
    PAM_DESA: "PAM / PAMSIMAS Desa",
};

export const SOURCE_STATUS_LABELS: Record<WaterSourceStatus, string> = {
    LAYAK: "Aman / Jernih",
    WASPADA: "Waspada",
    TERKENDALA: "Perlu Perhatian",
    PEMELIHARAAN: "Sedang Proses Rawat",
};

export const CLARITY_LABELS: Record<ClarityLevel, string> = {
    JERNIH: "Jernih",
    AGAK_KERUH: "Agak Keruh",
    KERUH: "Keruh",
};

export const ODOR_LABELS: Record<OdorLevel, string> = {
    TIDAK_BERBAU: "Tidak Berbau",
    BAU_KLORIN: "Berbau Kaporit",
    BAU_TANAH: "Berbau Tanah / Lumpur",
    BAU_BESI: "Berbau Besi / Karat",
    BAU_MENYENGAT: "Berbau Lain / Menyengat",
};

export const COLOR_LABELS: Record<ColorLevel, string> = {
    BENING: "Bening",
    KEKUNINGAN: "Kekuningan",
    KECOKLATAN: "Kecoklatan",
    KEHIJAUAN: "Kehijauan",
};

export const TASTE_LABELS: Record<TasteLevel, string> = {
    NORMAL: "Normal / Tawar",
    HAMBAR: "Agak Hambar",
    PAHIT_ASAM: "Pahit / Asam",
    BERASA_LOGAM: "Berasa Logam / Besi",
};

export const OVERALL_QUALITY_LABELS: Record<QualityOverallStatus, string> = {
    LAYAK: "Aman / Jernih",
    PERLU_TINDAKAN: "Waspada",
    TIDAK_LAYAK: "Perlu Perhatian",
};

export const TASK_TYPE_LABELS: Record<MaintenanceTaskType, string> = {
    PENGURASAN_TANDON: "Pengurasan Tandon",
    PEMBERSIHAN_SUMUR: "Pembersihan Sumur",
    KLORINASI: "Klorinasi & Disinfeksi",
    PERBAIKAN_PIPA: "Perbaikan Jaringan Pipa",
};

export const MAINTENANCE_STATUS_LABELS: Record<MaintenanceStatus, string> = {
    TERJADWAL: "Terjadwal",
    BERLANGSUNG: "Proses",
    SELESAI: "Selesai",
    DIBATALKAN: "Dibatalkan",
};

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
    AIR_MATI: "Pasokan Air Mati",
    AIR_KERUH: "Air Keruh / Berlumpur",
    BAU_WARNA: "Air Berbau / Berwarna",
    KEBOCORAN_PIPA: "Kebocoran Pipa",
    TEKANAN_LEMAH: "Tekanan Air Lemah",
    LAINNYA: "Kendala Lainnya",
};

export const SEVERITY_LABELS: Record<IssueSeverity, string> = {
    RENDAH: "Rendah",
    SEDANG: "Sedang",
    DARURAT: "Darurat",
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
    MENUNGGU: "Menunggu",
    DIPROSES: "Diproses",
    SELESAI: "Selesai",
};

