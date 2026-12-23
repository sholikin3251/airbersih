import { eq } from "drizzle-orm";
import { hashPassword } from "../lib/auth";
import { getDb, type AirBersihDb } from "./index";
import { users } from "./schema";

let ensureAdminPromise: Promise<void> | null = null;

/**
 * Ensures the single Pengelola PAMSIMAS admin account exists without inserting
 * any dummy water sources, logs, schedules, or reports.
 */
export async function seedAdminOnly(dbInstance?: AirBersihDb): Promise<boolean> {
  const db = dbInstance ?? getDb();
  if (!db) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi. Tidak dapat menginisialisasi akun admin.",
    );
  }

  const adminEmail = "admin@gmail.com";
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (existing) {
    return false;
  }

  await db.insert(users).values({
    name: "Pengelola PAMSIMAS",
    email: adminEmail,
    passwordHash: hashPassword("admin123"),
    role: "PENGELOLA",
    rtRw: "Kantor PAMSIMAS Desa",
    phone: null,
  });

  return true;
}

export async function ensureAdminExists(): Promise<void> {
  const db = getDb();
  if (!db) return;

  if (!ensureAdminPromise) {
    ensureAdminPromise = seedAdminOnly(db)
      .then(() => undefined)
      .catch((err) => {
        ensureAdminPromise = null;
        throw err;
      });
  }
  await ensureAdminPromise;
}

if (
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed.ts")
) {
  import("@next/env")
    .then(({ loadEnvConfig }) => {
      loadEnvConfig(process.cwd());
      return seedAdminOnly();
    })
    .then((created) => {
      console.log(
        created
          ? "Akun Pengelola PAMSIMAS (admin@gmail.com) berhasil dibuat."
          : "Akun admin@gmail.com sudah tersedia.",
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error("Gagal membuat akun admin:", err);
      process.exit(1);
    });
}
