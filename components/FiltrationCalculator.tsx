"use client";

import { useState } from "react";
import { Beaker } from "lucide-react";

export default function FiltrationCalculator() {
  const [liters, setLiters] = useState<number>(100);
  const [turbidity, setTurbidity] = useState<"RINGAN" | "SEDANG" | "PEKAT">(
    "SEDANG",
  );

  const alumGramsPerLiter =
    turbidity === "RINGAN" ? 0.05 : turbidity === "SEDANG" ? 0.1 : 0.15;
  const alumGrams = Math.round(liters * alumGramsPerLiter * 10) / 10;
  const alumTeaspoons = Math.round((alumGrams / 5) * 10) / 10;
  const settlingMinutes =
    turbidity === "RINGAN" ? 30 : turbidity === "SEDANG" ? 45 : 60;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-start gap-2.5 border-b border-slate-100 pb-4">
        <Beaker className="mt-0.5 h-4 w-4 shrink-0 text-[#0f4c81]" />
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Kalkulator Takaran Tawas Penjernihan Rumah Tangga
          </h2>
          <p className="text-xs text-slate-500">
            Estimasi dosis tawas untuk mengendapkan lumpur pada ember atau
            toren sementara sebelum air disaring.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Volume Air Baku</span>
            <span className="font-mono text-sm font-bold text-[#0f4c81]">
              {liters} Liter
            </span>
          </label>
          <input
            type="range"
            min="20"
            max="1000"
            step="10"
            value={liters}
            onChange={(e) => setLiters(Number(e.target.value))}
            className="w-full accent-[#0f4c81]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
            <span>20 L (Ember)</span>
            <span>500 L</span>
            <span>1000 L</span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700">
            Tingkat Kekeruhan Air
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["RINGAN", "SEDANG", "PEKAT"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setTurbidity(level)}
                className={`cursor-pointer rounded-md border px-2.5 py-2 text-xs font-semibold transition ${
                  turbidity === level
                    ? "border-[#0f4c81] bg-[#0f4c81] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {level === "RINGAN"
                  ? "Ringan"
                  : level === "SEDANG"
                    ? "Sedang"
                    : "Pekat"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-3.5">
          <p className="text-[11px] font-semibold uppercase text-slate-500">
            Takaran Tawas
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">
            {alumGrams} gram
          </p>
          <p className="text-xs text-slate-600">
            ± {alumTeaspoons} sendok teh rata
          </p>
        </div>

        <div className="p-3.5">
          <p className="text-[11px] font-semibold uppercase text-slate-500">
            Waktu Pengendapan
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">
            {settlingMinutes} menit
          </p>
          <p className="text-xs text-slate-600">
            Aduk merata 1 menit lalu diamkan
          </p>
        </div>

        <div className="p-3.5">
          <p className="text-[11px] font-semibold uppercase text-slate-500">
            Tahap Lanjutan
          </p>
          <p className="mt-1 text-xs font-bold text-slate-900">
            Ambil Lapisan Air Atas
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Buang endapan dasar, rebus mendidih sebelum diminum.
          </p>
        </div>
      </div>
    </section>
  );
}
