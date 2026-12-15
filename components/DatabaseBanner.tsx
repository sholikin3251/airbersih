import { Info } from "lucide-react";
import type { DatabaseConnectionState } from "../lib/queries";

export default function DatabaseBanner({
  dbState,
}: {
  dbState: DatabaseConnectionState;
}) {
  if (dbState === "CONNECTED") return null;

  return (
    <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-300 border-l-4 border-l-amber-600 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <div className="space-y-0.5">
        <p className="font-semibold">
          {dbState === "NOT_CONFIGURED"
            ? "Mode Data Contoh — Koneksi Neon PostgreSQL Belum Aktif"
            : "Tabel Database Neon Belum Dibuat"}
        </p>
        <p className="text-xs text-amber-900">
          {dbState === "NOT_CONFIGURED"
            ? "Data yang ditampilkan adalah data pratinjau. Isi URL Neon asli (postgresql://...) pada DATABASE_URL di .env.local lalu jalankan `npm run db:push`."
            : "Database terhubung, silakan jalankan `npm run db:push` dan `npm run db:seed` untuk menginisialisasi tabel."}
        </p>
      </div>
    </div>
  );
}
