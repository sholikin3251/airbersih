import { Database } from "lucide-react";
import type { DatabaseConnectionState } from "../lib/queries";

export default function DatabaseBanner({
  dbState,
}: {
  dbState: DatabaseConnectionState;
}) {
  if (dbState === "CONNECTED") return null;

  return (
    <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <p className="font-semibold">
            {dbState === "NOT_CONFIGURED"
              ? "Mode Pratinjau — Neon PostgreSQL Belum Terhubung"
              : "Skema Database Neon Belum Di-push"}
          </p>
          <p className="text-xs text-amber-800">
            {dbState === "NOT_CONFIGURED"
              ? "Data yang tampil adalah contoh pratinjau. Isi DATABASE_URL Neon pada .env.local (atau hubungkan Neon di Vercel) untuk menyimpan data secara langsung."
              : "Koneksi Neon aktif, namun tabel belum dibuat. Jalankan `npm run db:push` dan `npm run db:seed` untuk mengaktifkan penyimpanan permanen."}
          </p>
        </div>
      </div>
    </div>
  );
}
