import { count } from "drizzle-orm";
import { hashPassword } from "../lib/auth";
import { getDb, type AirBersihDb } from "./index";
import {
    maintenanceSchedules,
    outageReports,
    qualityLogs,
    users,
    waterSources,
} from "./schema";

let seedPromise: Promise<void> | null = null;

function daysAgo(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
}

function daysFromNow(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
}

export async function seedDatabase(dbInstance?: AirBersihDb): Promise<boolean> {
    const db = dbInstance ?? getDb();
    if (!db) {
        throw new Error(
            "DATABASE_URL belum dikonfigurasi. Tidak dapat menjalankan seed Neon PostgreSQL.",
        );
    }

    const [{ value: existingUsers }] = await db
        .select({ value: count() })
        .from(users);

    if (existingUsers > 0) {
        return false;
    }

    const insertedUsers = await db
        .insert(users)
        .values([
            {
                name: "Bapak Hendra Wijaya",
                email: "pengelola@airbersih.desa.id",
                passwordHash: hashPassword("pamsimas123"),
                role: "PENGELOLA",
                rtRw: "RW 01",
                phone: "0812-3456-7890",
            },
            {
                name: "Ibu Siti Aminah",
                email: "warga@airbersih.desa.id",
                passwordHash: hashPassword("warga123"),
                role: "WARGA",
                rtRw: "RT 02 / RW 01",
                phone: "0857-1122-3344",
            },
            {
                name: "Bapak Agus Santoso",
                email: "teknisi@airbersih.desa.id",
                passwordHash: hashPassword("pamsimas123"),
                role: "PENGELOLA",
                rtRw: "RW 02",
                phone: "0813-9988-7766",
            },
        ])
        .returning();

    const pengelola = insertedUsers[0];
    const warga = insertedUsers[1];
    const teknisi = insertedUsers[2] ?? pengelola;

    const insertedSources = await db
        .insert(waterSources)
        .values([
            {
                code: "TND-01",
                name: "Tandon Utama PAMSIMAS RW 01",
                type: "TANDON_BERSAMA",
                location: "Bukit Tirta, sebelah Balai Warga RW 01",
                rtRw: "RT 01-03 / RW 01",
                capacityLiters: 12000,
                status: "LAYAK",
            },
            {
                code: "PAM-02",
                name: "Instalasi PAM Desa Blok Timur",
                type: "PAM_DESA",
                location: "Jl. Sumber Rejeki No. 4",
                rtRw: "RT 04-06 / RW 02",
                capacityLiters: 18000,
                status: "WASPADA",
            },
            {
                code: "SMR-03",
                name: "Sumur Publik Masjid Al-Ikhlas",
                type: "SUMUR_PUBLIK",
                location: "Halaman Utara Masjid Al-Ikhlas",
                rtRw: "RT 02 / RW 01",
                capacityLiters: 5000,
                status: "LAYAK",
            },
            {
                code: "SMW-04",
                name: "Sumur Bor Komunal RT 05",
                type: "SUMUR_WARGA",
                location: "Gang Melati RT 05",
                rtRw: "RT 05 / RW 02",
                capacityLiters: 3500,
                status: "TERKENDALA",
            },
            {
                code: "TND-05",
                name: "Tandon Cadangan Dusun Krajan",
                type: "TANDON_BERSAMA",
                location: "Pertigaan Pos Kamling Krajan",
                rtRw: "RT 01 / RW 03",
                capacityLiters: 8000,
                status: "PEMELIHARAAN",
            },
        ])
        .returning();

    const [tandon01, pam02, sumur03, sumur04, tandon05] = insertedSources;

    await db.insert(qualityLogs).values([
        {
            waterSourceId: tandon01.id,
            checkedById: pengelola.id,
            ph: 7.2,
            clarity: "JERNIH",
            odor: "TIDAK_BERBAU",
            color: "BENING",
            taste: "NORMAL",
            overallStatus: "LAYAK",
            notes: "Kondisi sangat baik pasca pengurasan bulan lalu.",
            checkDate: daysAgo(12),
        },
        {
            waterSourceId: tandon01.id,
            checkedById: pengelola.id,
            ph: 7.1,
            clarity: "JERNIH",
            odor: "BAU_KLORIN",
            color: "BENING",
            taste: "NORMAL",
            overallStatus: "LAYAK",
            notes: "Kadar klorin ringan normal, aliran distribusi lancar.",
            checkDate: daysAgo(1),
        },
        {
            waterSourceId: pam02.id,
            checkedById: teknisi.id,
            ph: 7.4,
            clarity: "JERNIH",
            odor: "TIDAK_BERBAU",
            color: "BENING",
            taste: "NORMAL",
            overallStatus: "LAYAK",
            notes: "Tekanan pompa stabil.",
            checkDate: daysAgo(8),
        },
        {
            waterSourceId: pam02.id,
            checkedById: teknisi.id,
            ph: 6.4,
            clarity: "AGAK_KERUH",
            odor: "BAU_TANAH",
            color: "KEKUNINGAN",
            taste: "HAMBAR",
            overallStatus: "PERLU_TINDAKAN",
            notes: "Terdeteksi sedikit kekeruhan pasca hujan deras semalam.",
            checkDate: daysAgo(0),
        },
        {
            waterSourceId: sumur03.id,
            checkedById: pengelola.id,
            ph: 7.0,
            clarity: "JERNIH",
            odor: "TIDAK_BERBAU",
            color: "BENING",
            taste: "NORMAL",
            overallStatus: "LAYAK",
            notes: "Air jernih, layak untuk wudhu dan kebutuhan rumah tangga.",
            checkDate: daysAgo(2),
        },
        {
            waterSourceId: sumur04.id,
            checkedById: teknisi.id,
            ph: 5.8,
            clarity: "KERUH",
            odor: "BAU_BESI",
            color: "KECOKLATAN",
            taste: "BERASA_LOGAM",
            overallStatus: "TIDAK_LAYAK",
            notes: "Saringan pipa hisap tersumbat sedimen besi, perlu pembersihan.",
            checkDate: daysAgo(1),
        },
        {
            waterSourceId: tandon05.id,
            checkedById: pengelola.id,
            ph: 6.9,
            clarity: "AGAK_KERUH",
            odor: "BAU_TANAH",
            color: "KEKUNINGAN",
            taste: "NORMAL",
            overallStatus: "PERLU_TINDAKAN",
            notes: "Sedang dijadwalkan pengurasan lumut dasar tandon.",
            checkDate: daysAgo(3),
        },
    ]);

    await db.insert(maintenanceSchedules).values([
        {
            waterSourceId: tandon01.id,
            assignedToId: pengelola.id,
            title: "Pengurasan Rutin Tandon Utama RW 01",
            taskType: "PENGURASAN_TANDON",
            scheduledDate: daysFromNow(3),
            frequencyDays: 30,
            status: "TERJADWAL",
            impactNotice:
                "Aliran RT 01-03 RW 01 akan dimatikan sementara pukul 08.00–11.30 WIB. Mohon tampung air secukupnya.",
        },
        {
            waterSourceId: tandon05.id,
            assignedToId: teknisi.id,
            title: "Pengurasan & Sikat Dinding Tandon Krajan",
            taskType: "PENGURASAN_TANDON",
            scheduledDate: daysFromNow(0),
            frequencyDays: 30,
            status: "BERLANGSUNG",
            impactNotice:
                "Tandon Krajan sedang dikuras hari ini hingga pukul 14.00 WIB.",
        },
        {
            waterSourceId: sumur04.id,
            assignedToId: teknisi.id,
            title: "Pembersihan Filter & Pipa Hisap Sumur RT 05",
            taskType: "PEMBERSIHAN_SUMUR",
            scheduledDate: daysFromNow(1),
            frequencyDays: 45,
            status: "TERJADWAL",
            impactNotice:
                "Sumur Komunal RT 05 ditutup sementara selama proses pembilasan.",
        },
        {
            waterSourceId: pam02.id,
            assignedToId: pengelola.id,
            title: "Klorinasi & Pembilasan Bak Pengendap PAM Timur",
            taskType: "KLORINASI",
            scheduledDate: daysFromNow(6),
            frequencyDays: 14,
            status: "TERJADWAL",
            impactNotice:
                "Kemungkinan bau klorin ringan selama 2 jam pertama pasca pembilasan.",
        },
        {
            waterSourceId: sumur03.id,
            assignedToId: pengelola.id,
            title: "Pembersihan Bibir Sumur & Cek Kekeruhan",
            taskType: "PEMBERSIHAN_SUMUR",
            scheduledDate: daysAgo(15),
            frequencyDays: 30,
            status: "SELESAI",
            impactNotice: "Tidak ada pemadaman distribusi utama.",
            completionNotes: "Dinding sumur dibersihkan dan tutup pengaman diperbaiki.",
            completedAt: daysAgo(15),
        },
    ]);

    await db.insert(outageReports).values([
        {
            waterSourceId: sumur04.id,
            reporterId: warga.id,
            reporterName: "Ibu Siti Aminah",
            locationDetail: "Gang Melati RT 05 / RW 02 (dekat pos ronda)",
            issueType: "AIR_KERUH",
            severity: "DARURAT",
            description:
                "Air keluar berwarna kecoklatan dan berbau karat sejak pagi setelah pompa menyala.",
            status: "DIPROSES",
            resolutionNotes:
                "Tim teknisi sudah mengecek kualitas awal dan menjadwalkan pembersihan pipa hisap besok pagi.",
            handledById: teknisi.id,
        },
        {
            waterSourceId: pam02.id,
            reporterId: warga.id,
            reporterName: "Bapak Rahmat Hidayat",
            locationDetail: "Jl. Sumber Rejeki RT 04 / RW 02",
            issueType: "TEKANAN_LEMAH",
            severity: "SEDANG",
            description:
                "Aliran air ke rumah di bagian ujung gang sangat kecil pada jam 06.00-08.00 WIB.",
            status: "MENUNGGU",
        },
        {
            waterSourceId: tandon01.id,
            reporterId: warga.id,
            reporterName: "Ibu Lestari",
            locationDetail: "RT 02 / RW 01 Blok C",
            issueType: "KEBOCORAN_PIPA",
            severity: "SEDANG",
            description:
                "Ada rembesan air pada sambungan pipa distribusi dekat tiang listrik.",
            status: "SELESAI",
            resolutionNotes:
                "Klem pipa dan seal sambungan telah diganti oleh tim PAMSIMAS.",
            handledById: pengelola.id,
            resolvedAt: daysAgo(4),
        },
    ]);

    return true;
}

export async function ensureSeeded(): Promise<void> {
    const db = getDb();
    if (!db) return;

    if (!seedPromise) {
        seedPromise = seedDatabase(db)
            .then(() => undefined)
            .catch((err) => {
                seedPromise = null;
                throw err;
            });
    }
    await seedPromise;
}

if (
    typeof process !== "undefined" &&
    process.argv[1] &&
    process.argv[1].endsWith("seed.ts")
) {
    import("@next/env")
        .then(({ loadEnvConfig }) => {
            loadEnvConfig(process.cwd());
            return seedDatabase();
        })
        .then((seeded) => {
            console.log(
                seeded
                    ? "Seed Neon PostgreSQL AirBersih berhasil diisi."
                    : "Database sudah memiliki data, seed dilewati.",
            );
            process.exit(0);
        })
        .catch((err) => {
            console.error("Gagal menjalankan seed:", err);
            process.exit(1);
        });
}

