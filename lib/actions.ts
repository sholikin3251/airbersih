"use server";

import { and, desc, eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireDb, type AirBersihDb } from "../db";
import {
  maintenanceSchedules,
  outageReports,
  qualityLogs,
  users,
  waterSources,
} from "../db/schema";
import { ensureAdminExists } from "../db/seed";
import {
  clearSessionCookie,
  getCurrentUser,
  hashPassword,
  requireSessionUser,
  setSessionCookie,
  verifyPassword,
} from "./auth";
import { evaluateWaterQuality } from "./quality-rules";
import type {
  ClarityLevel,
  ColorLevel,
  IssueSeverity,
  IssueType,
  MaintenanceStatus,
  MaintenanceTaskType,
  OdorLevel,
  ReportStatus,
  TasteLevel,
  UserRole,
  WaterSourceType,
} from "./types";

export interface ActionState {
  ok: boolean;
  message: string;
}

const OK_EMPTY: ActionState = { ok: true, message: "" };

function getString(formData: FormData, key: string): string {
  const val = formData.get(key);
  return typeof val === "string" ? val.trim() : "";
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = getString(formData, "email").toLowerCase();
  const password = getString(formData, "password");

  if (!email || !password) {
    return { ok: false, message: "Email dan kata sandi wajib diisi." };
  }

  let db;
  try {
    db = requireDb();
    await ensureAdminExists();
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Koneksi database Neon belum siap.",
    };
  }

  const [found] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { ok: false, message: "Email atau kata sandi tidak sesuai." };
  }

  await setSessionCookie({
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role as UserRole,
    rtRw: found.rtRw,
  });

  redirect("/");
  return OK_EMPTY;
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/");
}

export async function createWargaAccountAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireSessionUser("PENGELOLA");
    const db = requireDb();

    const name = getString(formData, "name");
    const email = getString(formData, "email").toLowerCase();
    const password = getString(formData, "password");
    const rtRw = getString(formData, "rtRw") || "RT 01 / RW 01";
    const phone = getString(formData, "phone");

    if (!name || !email || password.length < 6) {
      return {
        ok: false,
        message:
          "Nama warga, email valid, dan kata sandi minimal 6 karakter wajib diisi.",
      };
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return {
        ok: false,
        message: `Email ${email} sudah terdaftar di sistem.`,
      };
    }

    await db.insert(users).values({
      name,
      email,
      passwordHash: hashPassword(password),
      role: "WARGA",
      rtRw,
      phone: phone || null,
    });

    updateTag("warga-users");
    return {
      ok: true,
      message: `Akun warga "${name}" (${email}) berhasil didaftarkan.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal mendaftarkan akun warga.",
    };
  }
}

export async function deleteWargaAccountAction(
  formData: FormData,
): Promise<void> {
  await requireSessionUser("PENGELOLA");
  const db = requireDb();

  const userId = Number.parseInt(getString(formData, "userId"), 10);
  if (!Number.isFinite(userId)) return;

  await db
    .delete(users)
    .where(and(eq(users.id, userId), eq(users.role, "WARGA")));

  updateTag("warga-users");
}

export async function createWaterSourceAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireSessionUser("PENGELOLA");
    const db = requireDb();

    const code = getString(formData, "code").toUpperCase();
    const name = getString(formData, "name");
    const type = getString(formData, "type") as WaterSourceType;
    const location = getString(formData, "location");
    const rtRw = getString(formData, "rtRw");
    const capacityRaw = getString(formData, "capacityLiters");
    const capacityLiters = capacityRaw ? Number.parseInt(capacityRaw, 10) : null;

    if (!code || !name || !type || !location || !rtRw) {
      return {
        ok: false,
        message: "Kode, nama sumber air, jenis, lokasi, dan RT/RW wajib diisi.",
      };
    }

    const [dup] = await db
      .select({ id: waterSources.id })
      .from(waterSources)
      .where(eq(waterSources.code, code))
      .limit(1);

    if (dup) {
      return {
        ok: false,
        message: `Kode sumber air ${code} sudah digunakan.`,
      };
    }

    await db.insert(waterSources).values({
      code,
      name,
      type,
      location,
      rtRw,
      capacityLiters:
        capacityLiters && Number.isFinite(capacityLiters)
          ? capacityLiters
          : null,
      status: "LAYAK",
    });

    updateTag("water-sources");
    return {
      ok: true,
      message: `Sumber air "${name}" berhasil ditambahkan.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal menambahkan sumber air.",
    };
  }
}

export async function createQualityLogAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireSessionUser("PENGELOLA");
    const db = requireDb();

    const waterSourceId = Number.parseInt(
      getString(formData, "waterSourceId"),
      10,
    );
    const ph = Number.parseFloat(getString(formData, "ph"));
    const clarity = getString(formData, "clarity") as ClarityLevel;
    const odor = getString(formData, "odor") as OdorLevel;
    const color = getString(formData, "color") as ColorLevel;
    const taste = getString(formData, "taste") as TasteLevel;
    const checkDateRaw = getString(formData, "checkDate");
    const notes = getString(formData, "notes");

    if (
      !Number.isFinite(waterSourceId) ||
      !Number.isFinite(ph) ||
      ph < 0 ||
      ph > 14 ||
      !clarity ||
      !odor ||
      !color ||
      !taste
    ) {
      return {
        ok: false,
        message:
          "Pastikan sumber air, nilai pH (0–14), kejernihan, bau, warna, dan rasa terisi lengkap.",
      };
    }

    const checkDate = checkDateRaw ? new Date(checkDateRaw) : new Date();
    if (Number.isNaN(checkDate.getTime())) {
      return { ok: false, message: "Format tanggal pemeriksaan tidak valid." };
    }

    const assessment = evaluateWaterQuality({
      ph,
      clarity,
      odor,
      color,
      taste,
    });

    await db.insert(qualityLogs).values({
      waterSourceId,
      checkedById: user.id,
      ph: Math.round(ph * 10) / 10,
      clarity,
      odor,
      color,
      taste,
      overallStatus: assessment.overallStatus,
      notes: notes || null,
      checkDate,
    });

    await db
      .update(waterSources)
      .set({ status: assessment.recommendedSourceStatus })
      .where(eq(waterSources.id, waterSourceId));

    updateTag("quality-logs");
    updateTag("water-sources");

    return {
      ok: true,
      message: `Pemeriksaan dicatat (${assessment.overallStatus.replaceAll("_", " ")}). ${assessment.recommendation}`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Gagal menyimpan catatan kualitas air.",
    };
  }
}

export async function createScheduleAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireSessionUser("PENGELOLA");
    const db = requireDb();

    const waterSourceId = Number.parseInt(
      getString(formData, "waterSourceId"),
      10,
    );
    const title = getString(formData, "title");
    const taskType = getString(formData, "taskType") as MaintenanceTaskType;
    const scheduledDateRaw = getString(formData, "scheduledDate");
    const frequencyDays = Number.parseInt(
      getString(formData, "frequencyDays") || "30",
      10,
    );
    const impactNotice = getString(formData, "impactNotice");

    if (
      !Number.isFinite(waterSourceId) ||
      !title ||
      !taskType ||
      !scheduledDateRaw
    ) {
      return {
        ok: false,
        message: "Sumber air, judul jadwal, jenis tugas, dan tanggal wajib diisi.",
      };
    }

    const scheduledDate = new Date(scheduledDateRaw);
    if (Number.isNaN(scheduledDate.getTime())) {
      return { ok: false, message: "Tanggal jadwal tidak valid." };
    }

    await db.insert(maintenanceSchedules).values({
      waterSourceId,
      assignedToId: user.id,
      title,
      taskType,
      scheduledDate,
      frequencyDays:
        Number.isFinite(frequencyDays) && frequencyDays > 0
          ? frequencyDays
          : 30,
      status: "TERJADWAL",
      impactNotice: impactNotice || null,
    });

    updateTag("schedules");
    return {
      ok: true,
      message: "Jadwal pengurasan/pemeliharaan berhasil ditambahkan.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal membuat jadwal pemeliharaan.",
    };
  }
}

async function restoreSourceStatusFromLatestLog(
  db: AirBersihDb,
  waterSourceId: number,
): Promise<void> {
  const [latest] = await db
    .select()
    .from(qualityLogs)
    .where(eq(qualityLogs.waterSourceId, waterSourceId))
    .orderBy(desc(qualityLogs.checkDate), desc(qualityLogs.id))
    .limit(1);

  const nextStatus = latest
    ? evaluateWaterQuality({
        ph: latest.ph,
        clarity: latest.clarity as ClarityLevel,
        odor: latest.odor as OdorLevel,
        color: latest.color as ColorLevel,
        taste: latest.taste as TasteLevel,
      }).recommendedSourceStatus
    : "LAYAK";

  await db
    .update(waterSources)
    .set({ status: nextStatus })
    .where(eq(waterSources.id, waterSourceId));
}

export async function updateScheduleStatusAction(
  formData: FormData,
): Promise<void> {
  await requireSessionUser("PENGELOLA");
  const db = requireDb();

  const scheduleId = Number.parseInt(getString(formData, "scheduleId"), 10);
  const nextStatus = getString(formData, "nextStatus") as MaintenanceStatus;
  const completionNotes = getString(formData, "completionNotes");
  const scheduleNextCycle = getString(formData, "scheduleNextCycle") === "true";

  if (!Number.isFinite(scheduleId) || !nextStatus) return;

  const [existing] = await db
    .select()
    .from(maintenanceSchedules)
    .where(eq(maintenanceSchedules.id, scheduleId))
    .limit(1);

  if (!existing) return;

  const allowedTransitions: Record<string, MaintenanceStatus[]> = {
    TERJADWAL: ["BERLANGSUNG", "SELESAI", "DIBATALKAN"],
    BERLANGSUNG: ["SELESAI", "DIBATALKAN"],
    SELESAI: [],
    DIBATALKAN: [],
  };

  if (!allowedTransitions[existing.status]?.includes(nextStatus)) {
    return;
  }

  await db
    .update(maintenanceSchedules)
    .set({
      status: nextStatus,
      completionNotes: completionNotes || existing.completionNotes,
      completedAt: nextStatus === "SELESAI" ? new Date() : null,
    })
    .where(eq(maintenanceSchedules.id, scheduleId));

  if (nextStatus === "BERLANGSUNG") {
    await db
      .update(waterSources)
      .set({ status: "PEMELIHARAAN" })
      .where(eq(waterSources.id, existing.waterSourceId));
  } else if (
    nextStatus === "SELESAI" ||
    (nextStatus === "DIBATALKAN" && existing.status === "BERLANGSUNG")
  ) {
    await restoreSourceStatusFromLatestLog(db, existing.waterSourceId);

    if (
      nextStatus === "SELESAI" &&
      scheduleNextCycle &&
      existing.frequencyDays > 0
    ) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + existing.frequencyDays);
      await db.insert(maintenanceSchedules).values({
        waterSourceId: existing.waterSourceId,
        assignedToId: existing.assignedToId,
        title: existing.title,
        taskType: existing.taskType,
        scheduledDate: nextDate,
        frequencyDays: existing.frequencyDays,
        status: "TERJADWAL",
        impactNotice: existing.impactNotice,
      });
    }
  }

  updateTag("schedules");
  updateTag("water-sources");
}

export async function rescheduleMaintenanceAction(
  formData: FormData,
): Promise<void> {
  await requireSessionUser("PENGELOLA");
  const db = requireDb();

  const scheduleId = Number.parseInt(getString(formData, "scheduleId"), 10);
  const newDateRaw = getString(formData, "newScheduledDate");
  const impactNotice = getString(formData, "impactNotice");

  if (!Number.isFinite(scheduleId) || !newDateRaw) return;
  const newDate = new Date(newDateRaw);
  if (Number.isNaN(newDate.getTime())) return;

  const [existing] = await db
    .select()
    .from(maintenanceSchedules)
    .where(eq(maintenanceSchedules.id, scheduleId))
    .limit(1);

  if (!existing || existing.status !== "TERJADWAL") return;

  await db
    .update(maintenanceSchedules)
    .set({
      scheduledDate: newDate,
      impactNotice: impactNotice || existing.impactNotice,
    })
    .where(eq(maintenanceSchedules.id, scheduleId));

  updateTag("schedules");
}

export async function createOutageReportAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const db = requireDb();
    const sessionUser = await getCurrentUser();

    const waterSourceRaw = getString(formData, "waterSourceId");
    const waterSourceId = waterSourceRaw
      ? Number.parseInt(waterSourceRaw, 10)
      : null;
    const reporterName =
      sessionUser?.name || getString(formData, "reporterName");
    const locationDetail = getString(formData, "locationDetail");
    const issueType = getString(formData, "issueType") as IssueType;
    const severity = (getString(formData, "severity") ||
      "SEDANG") as IssueSeverity;
    const description = getString(formData, "description");

    if (!reporterName || !locationDetail || !issueType || !description) {
      return {
        ok: false,
        message:
          "Nama pelapor, lokasi detail (RT/RW), jenis kendala, dan keterangan wajib diisi.",
      };
    }

    await db.insert(outageReports).values({
      waterSourceId:
        waterSourceId && Number.isFinite(waterSourceId) ? waterSourceId : null,
      reporterId: sessionUser?.id ?? null,
      reporterName,
      locationDetail,
      issueType,
      severity,
      description,
      status: "MENUNGGU",
    });

    if (
      waterSourceId &&
      Number.isFinite(waterSourceId) &&
      severity === "DARURAT"
    ) {
      await db
        .update(waterSources)
        .set({ status: "TERKENDALA" })
        .where(eq(waterSources.id, waterSourceId));
    }

    updateTag("reports");
    updateTag("water-sources");

    return {
      ok: true,
      message:
        "Laporan kendala air berhasil dikirim ke tim Pengelola PAMSIMAS Desa.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Gagal mengirim laporan kendala.",
    };
  }
}

export async function updateOutageReportStatusAction(
  formData: FormData,
): Promise<void> {
  const user = await requireSessionUser("PENGELOLA");
  const db = requireDb();

  const reportId = Number.parseInt(getString(formData, "reportId"), 10);
  const status = getString(formData, "status") as ReportStatus;
  const resolutionNotes = getString(formData, "resolutionNotes");

  if (!Number.isFinite(reportId) || !status) return;

  const [existing] = await db
    .select()
    .from(outageReports)
    .where(eq(outageReports.id, reportId))
    .limit(1);

  if (!existing) return;

  const allowedTransitions: Record<string, ReportStatus[]> = {
    MENUNGGU: ["DIPROSES", "SELESAI"],
    DIPROSES: ["SELESAI"],
    SELESAI: [],
  };

  if (!allowedTransitions[existing.status]?.includes(status)) {
    return;
  }

  await db
    .update(outageReports)
    .set({
      status,
      resolutionNotes: resolutionNotes || existing.resolutionNotes,
      handledById: user.id,
      resolvedAt: status === "SELESAI" ? new Date() : null,
    })
    .where(eq(outageReports.id, reportId));

  if (status === "SELESAI" && existing.waterSourceId) {
    await restoreSourceStatusFromLatestLog(db, existing.waterSourceId);
  }

  updateTag("reports");
  updateTag("water-sources");
}
