import { desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { alias } from "drizzle-orm/pg-core";
import { getDb } from "../db";
import {
  maintenanceSchedules,
  outageReports,
  qualityLogs,
  users,
  waterSources,
} from "../db/schema";
import { ensureAdminExists } from "../db/seed";
import type {
  ClarityLevel,
  ColorLevel,
  IssueSeverity,
  IssueType,
  MaintenanceScheduleItem,
  MaintenanceStatus,
  MaintenanceTaskType,
  OdorLevel,
  OutageReportItem,
  QualityLogItem,
  QualityOverallStatus,
  ReportStatus,
  TasteLevel,
  WargaAccountItem,
  WaterSourceStatus,
  WaterSourceType,
  WaterSourceWithQuality,
} from "./types";

export type DatabaseConnectionState =
  | "CONNECTED"
  | "NOT_CONFIGURED"
  | "NEEDS_MIGRATION";

export interface DataResult<T> {
  data: T;
  dbState: DatabaseConnectionState;
}

function isMissingTableError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error);
  return (
    message.includes("does not exist") ||
    message.includes("42p01") ||
    message.includes("relation")
  );
}

export async function getWaterSourcesWithLatestQuality(): Promise<
  DataResult<WaterSourceWithQuality[]>
> {
  "use cache";
  cacheTag("water-sources", "quality-logs");
  cacheLife("minutes");

  const db = getDb();
  if (!db) {
    return { data: [], dbState: "NOT_CONFIGURED" };
  }

  try {
    await ensureAdminExists();

    const sources = await db
      .select()
      .from(waterSources)
      .orderBy(waterSources.code);

    const logs = await db
      .select({
        id: qualityLogs.id,
        waterSourceId: qualityLogs.waterSourceId,
        ph: qualityLogs.ph,
        clarity: qualityLogs.clarity,
        odor: qualityLogs.odor,
        color: qualityLogs.color,
        taste: qualityLogs.taste,
        overallStatus: qualityLogs.overallStatus,
        notes: qualityLogs.notes,
        checkDate: qualityLogs.checkDate,
        checkerName: users.name,
      })
      .from(qualityLogs)
      .leftJoin(users, eq(qualityLogs.checkedById, users.id))
      .orderBy(desc(qualityLogs.checkDate), desc(qualityLogs.id));

    const latestBySource = new Map<
      number,
      WaterSourceWithQuality["latestQuality"]
    >();

    for (const log of logs) {
      if (!latestBySource.has(log.waterSourceId)) {
        latestBySource.set(log.waterSourceId, {
          id: log.id,
          ph: log.ph,
          clarity: log.clarity as ClarityLevel,
          odor: log.odor as OdorLevel,
          color: log.color as ColorLevel,
          taste: log.taste as TasteLevel,
          overallStatus: log.overallStatus as QualityOverallStatus,
          notes: log.notes,
          checkDate: log.checkDate.toISOString(),
          checkerName: log.checkerName,
        });
      }
    }

    const mapped: WaterSourceWithQuality[] = sources.map((src) => ({
      id: src.id,
      code: src.code,
      name: src.name,
      type: src.type as WaterSourceType,
      location: src.location,
      rtRw: src.rtRw,
      capacityLiters: src.capacityLiters,
      status: src.status as WaterSourceStatus,
      createdAt: src.createdAt.toISOString(),
      latestQuality: latestBySource.get(src.id) ?? null,
    }));

    return { data: mapped, dbState: "CONNECTED" };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { data: [], dbState: "NEEDS_MIGRATION" };
    }
    throw error;
  }
}

export async function getQualityLogs(): Promise<DataResult<QualityLogItem[]>> {
  "use cache";
  cacheTag("quality-logs", "water-sources");
  cacheLife("minutes");

  const db = getDb();
  if (!db) {
    return { data: [], dbState: "NOT_CONFIGURED" };
  }

  try {
    await ensureAdminExists();

    const rows = await db
      .select({
        id: qualityLogs.id,
        waterSourceId: qualityLogs.waterSourceId,
        waterSourceName: waterSources.name,
        waterSourceCode: waterSources.code,
        waterSourceType: waterSources.type,
        checkedById: qualityLogs.checkedById,
        checkerName: users.name,
        ph: qualityLogs.ph,
        clarity: qualityLogs.clarity,
        odor: qualityLogs.odor,
        color: qualityLogs.color,
        taste: qualityLogs.taste,
        overallStatus: qualityLogs.overallStatus,
        notes: qualityLogs.notes,
        checkDate: qualityLogs.checkDate,
        createdAt: qualityLogs.createdAt,
      })
      .from(qualityLogs)
      .innerJoin(waterSources, eq(qualityLogs.waterSourceId, waterSources.id))
      .leftJoin(users, eq(qualityLogs.checkedById, users.id))
      .orderBy(desc(qualityLogs.checkDate), desc(qualityLogs.id));

    return {
      dbState: "CONNECTED",
      data: rows.map((r) => ({
        id: r.id,
        waterSourceId: r.waterSourceId,
        waterSourceName: r.waterSourceName,
        waterSourceCode: r.waterSourceCode,
        waterSourceType: r.waterSourceType as WaterSourceType,
        checkedById: r.checkedById,
        checkerName: r.checkerName,
        ph: r.ph,
        clarity: r.clarity as ClarityLevel,
        odor: r.odor as OdorLevel,
        color: r.color as ColorLevel,
        taste: r.taste as TasteLevel,
        overallStatus: r.overallStatus as QualityOverallStatus,
        notes: r.notes,
        checkDate: r.checkDate.toISOString(),
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { data: [], dbState: "NEEDS_MIGRATION" };
    }
    throw error;
  }
}

export async function getMaintenanceSchedules(): Promise<
  DataResult<MaintenanceScheduleItem[]>
> {
  "use cache";
  cacheTag("schedules", "water-sources");
  cacheLife("minutes");

  const db = getDb();
  if (!db) {
    return { data: [], dbState: "NOT_CONFIGURED" };
  }

  try {
    await ensureAdminExists();

    const rows = await db
      .select({
        id: maintenanceSchedules.id,
        waterSourceId: maintenanceSchedules.waterSourceId,
        waterSourceName: waterSources.name,
        waterSourceCode: waterSources.code,
        waterSourceLocation: waterSources.location,
        assignedToId: maintenanceSchedules.assignedToId,
        assigneeName: users.name,
        title: maintenanceSchedules.title,
        taskType: maintenanceSchedules.taskType,
        scheduledDate: maintenanceSchedules.scheduledDate,
        frequencyDays: maintenanceSchedules.frequencyDays,
        status: maintenanceSchedules.status,
        impactNotice: maintenanceSchedules.impactNotice,
        completionNotes: maintenanceSchedules.completionNotes,
        completedAt: maintenanceSchedules.completedAt,
        createdAt: maintenanceSchedules.createdAt,
      })
      .from(maintenanceSchedules)
      .innerJoin(
        waterSources,
        eq(maintenanceSchedules.waterSourceId, waterSources.id),
      )
      .leftJoin(users, eq(maintenanceSchedules.assignedToId, users.id))
      .orderBy(maintenanceSchedules.scheduledDate);

    return {
      dbState: "CONNECTED",
      data: rows.map((r) => ({
        id: r.id,
        waterSourceId: r.waterSourceId,
        waterSourceName: r.waterSourceName,
        waterSourceCode: r.waterSourceCode,
        waterSourceLocation: r.waterSourceLocation,
        assignedToId: r.assignedToId,
        assigneeName: r.assigneeName,
        title: r.title,
        taskType: r.taskType as MaintenanceTaskType,
        scheduledDate: r.scheduledDate.toISOString(),
        frequencyDays: r.frequencyDays,
        status: r.status as MaintenanceStatus,
        impactNotice: r.impactNotice,
        completionNotes: r.completionNotes,
        completedAt: r.completedAt ? r.completedAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { data: [], dbState: "NEEDS_MIGRATION" };
    }
    throw error;
  }
}

export async function getOutageReports(): Promise<
  DataResult<OutageReportItem[]>
> {
  "use cache";
  cacheTag("reports", "water-sources");
  cacheLife("minutes");

  const db = getDb();
  if (!db) {
    return { data: [], dbState: "NOT_CONFIGURED" };
  }

  try {
    await ensureAdminExists();

    const handlerUsers = alias(users, "handler_users");

    const rows = await db
      .select({
        id: outageReports.id,
        waterSourceId: outageReports.waterSourceId,
        waterSourceName: waterSources.name,
        reporterId: outageReports.reporterId,
        reporterName: outageReports.reporterName,
        locationDetail: outageReports.locationDetail,
        issueType: outageReports.issueType,
        severity: outageReports.severity,
        description: outageReports.description,
        status: outageReports.status,
        resolutionNotes: outageReports.resolutionNotes,
        handledById: outageReports.handledById,
        handlerName: handlerUsers.name,
        resolvedAt: outageReports.resolvedAt,
        createdAt: outageReports.createdAt,
      })
      .from(outageReports)
      .leftJoin(waterSources, eq(outageReports.waterSourceId, waterSources.id))
      .leftJoin(handlerUsers, eq(outageReports.handledById, handlerUsers.id))
      .orderBy(desc(outageReports.createdAt), desc(outageReports.id));

    return {
      dbState: "CONNECTED",
      data: rows.map((r) => ({
        id: r.id,
        waterSourceId: r.waterSourceId,
        waterSourceName: r.waterSourceName,
        reporterId: r.reporterId,
        reporterName: r.reporterName,
        locationDetail: r.locationDetail,
        issueType: r.issueType as IssueType,
        severity: r.severity as IssueSeverity,
        description: r.description,
        status: r.status as ReportStatus,
        resolutionNotes: r.resolutionNotes,
        handledById: r.handledById,
        handlerName: r.handlerName,
        resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { data: [], dbState: "NEEDS_MIGRATION" };
    }
    throw error;
  }
}

export async function getRegisteredWargaUsers(): Promise<
  DataResult<WargaAccountItem[]>
> {
  "use cache";
  cacheTag("warga-users");
  cacheLife("minutes");

  const db = getDb();
  if (!db) {
    return { data: [], dbState: "NOT_CONFIGURED" };
  }

  try {
    await ensureAdminExists();

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        rtRw: users.rtRw,
        phone: users.phone,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, "WARGA"))
      .orderBy(desc(users.createdAt), desc(users.id));

    return {
      dbState: "CONNECTED",
      data: rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        rtRw: r.rtRw,
        phone: r.phone,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { data: [], dbState: "NEEDS_MIGRATION" };
    }
    throw error;
  }
}

export async function getDashboardOverview() {
  const [sourcesRes, schedulesRes, reportsRes] = await Promise.all([
    getWaterSourcesWithLatestQuality(),
    getMaintenanceSchedules(),
    getOutageReports(),
  ]);

  const sources = sourcesRes.data;
  const schedules = schedulesRes.data;
  const reports = reportsRes.data;

  const healthyCount = sources.filter((s) => s.status === "LAYAK").length;
  const alertCount = sources.filter(
    (s) => s.status === "WASPADA" || s.status === "TERKENDALA",
  ).length;
  const upcomingSchedules = schedules.filter(
    (s) => s.status === "TERJADWAL" || s.status === "BERLANGSUNG",
  );
  const activeReports = reports.filter((r) => r.status !== "SELESAI");

  return {
    dbState: sourcesRes.dbState,
    stats: {
      totalSources: sources.length,
      healthyCount,
      alertCount,
      upcomingScheduleCount: upcomingSchedules.length,
      activeReportCount: activeReports.length,
    },
    sources,
    upcomingSchedules: upcomingSchedules.slice(0, 4),
    recentReports: reports.slice(0, 4),
  };
}
