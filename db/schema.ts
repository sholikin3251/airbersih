import {
    doublePrecision,
    integer,
    pgTable,
    serial,
    text,
    timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("WARGA"), // PENGELOLA | WARGA
    rtRw: text("rt_rw"),
    phone: text("phone"),
    createdAt: timestamp("created_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
});

export const waterSources = pgTable("water_sources", {
    id: serial("id").primaryKey(),
    code: text("code").notNull().unique(),
    name: text("name").notNull(),
    type: text("type").notNull(), // SUMUR_WARGA | SUMUR_PUBLIK | TANDON_BERSAMA | PAM_DESA
    location: text("location").notNull(),
    rtRw: text("rt_rw").notNull(),
    capacityLiters: integer("capacity_liters"),
    status: text("status").notNull().default("LAYAK"), // LAYAK | WASPADA | TERKENDALA | PEMELIHARAAN
    createdAt: timestamp("created_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
});

export const qualityLogs = pgTable("quality_logs", {
    id: serial("id").primaryKey(),
    waterSourceId: integer("water_source_id")
        .notNull()
        .references(() => waterSources.id, { onDelete: "cascade" }),
    checkedById: integer("checked_by_id").references(() => users.id, {
        onDelete: "set null",
    }),
    ph: doublePrecision("ph").notNull(),
    clarity: text("clarity").notNull(), // JERNIH | AGAK_KERUH | KERUH
    odor: text("odor").notNull(), // TIDAK_BERBAU | BAU_KLORIN | BAU_TANAH | BAU_BESI | BAU_MENYENGAT
    color: text("color").notNull(), // BENING | KEKUNINGAN | KECOKLATAN | KEHIJAUAN
    taste: text("taste").notNull(), // NORMAL | HAMBAR | PAHIT_ASAM | BERASA_LOGAM
    overallStatus: text("overall_status").notNull(), // LAYAK | PERLU_TINDAKAN | TIDAK_LAYAK
    notes: text("notes"),
    checkDate: timestamp("check_date", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
});

export const maintenanceSchedules = pgTable("maintenance_schedules", {
    id: serial("id").primaryKey(),
    waterSourceId: integer("water_source_id")
        .notNull()
        .references(() => waterSources.id, { onDelete: "cascade" }),
    assignedToId: integer("assigned_to_id").references(() => users.id, {
        onDelete: "set null",
    }),
    title: text("title").notNull(),
    taskType: text("task_type").notNull(), // PENGURASAN_TANDON | PEMBERSIHAN_SUMUR | KLORINASI | PERBAIKAN_PIPA
    scheduledDate: timestamp("scheduled_date", { withTimezone: true }).notNull(),
    frequencyDays: integer("frequency_days").notNull().default(30),
    status: text("status").notNull().default("TERJADWAL"), // TERJADWAL | BERLANGSUNG | SELESAI | DIBATALKAN
    impactNotice: text("impact_notice"),
    completionNotes: text("completion_notes"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
});

export const outageReports = pgTable("outage_reports", {
    id: serial("id").primaryKey(),
    waterSourceId: integer("water_source_id").references(() => waterSources.id, {
        onDelete: "set null",
    }),
    reporterId: integer("reporter_id").references(() => users.id, {
        onDelete: "set null",
    }),
    reporterName: text("reporter_name").notNull(),
    locationDetail: text("location_detail").notNull(),
    issueType: text("issue_type").notNull(), // AIR_MATI | AIR_KERUH | BAU_WARNA | KEBOCORAN_PIPA | TEKANAN_LEMAH
    severity: text("severity").notNull().default("SEDANG"), // RENDAH | SEDANG | DARURAT
    description: text("description").notNull(),
    status: text("status").notNull().default("MENUNGGU"), // MENUNGGU | DIPROSES | SELESAI
    resolutionNotes: text("resolution_notes"),
    handledById: integer("handled_by_id").references(() => users.id, {
        onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
});

