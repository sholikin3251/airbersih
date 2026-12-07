import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type AirBersihDb = NeonHttpDatabase<typeof schema>;

let cachedDb: AirBersihDb | null = null;
let cachedUrl: string | null = null;

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes("USER:PASSWORD@EP-XXXX")) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

export function getDb(): AirBersihDb | null {
  const url = getDatabaseUrl();
  if (!url) return null;

  if (cachedDb && cachedUrl === url) {
    return cachedDb;
  }

  const sql = neon(url);
  cachedDb = drizzle(sql, { schema });
  cachedUrl = url;
  return cachedDb;
}

export function requireDb(): AirBersihDb {
  const db = getDb();
  if (!db) {
    throw new Error(
      "DATABASE_URL Neon PostgreSQL belum dikonfigurasi. Tambahkan DATABASE_URL pada .env.local atau Environment Variables di Vercel.",
    );
  }
  return db;
}
