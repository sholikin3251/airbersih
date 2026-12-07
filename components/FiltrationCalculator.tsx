"use client";

import { useState } from "react";
import { Beaker, Droplets } from "lucide-react";
import SpotlightCard from "./reactbits/SpotlightCard";

export default function FiltrationCalculator() {
  const [liters, setLiters] = useState<number>(100);
  const [turbidity, setTurbidity] = useState<"RINGAN" | "SEDANG" | "PEKAT">(
    "SEDANG",
  );

  // Acuan praktis penjernihan rumah tangga:
  // Tawas: ~1 gram per 10-20 liter tergantung kekeruhan (0.05 - 0.15 g/L)
  const alumGramsPerLiter =
    turbidity === "RINGAN" ? 0.05 : turbidity === "SEDANG" ? 0.1 : 0.15;
  const alumGrams = Math.round(liters * alumGramsPerLiter * 10) / 10;
  const alumTeaspoons = Math.round((alumGrams / 5) * 10) / 10;
  const settlingMinutes =
    turbidity === "RINGAN" ? 30 : turbidity === "SEDANG" ? 45 : 60;

  return (
    <SpotlightCard className="p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Beaker className="h-5 w-5 text-teal-700" />
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Kalkulator Takaran Penjernihan Tawas
          </h3>
          <p className="text-xs text-slate-500">
            Hitung perkiraan dosis tawas untuk mengendapkan lumpur di ember atau
            tandon rumah tangga.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Volume Air dalam Wadah</span>
            <span className="font-mono text-teal-800">{liters} Liter</span>
          </label>
          <input
            type="range"
            min="20"
            max="1000"
            step="10"
            value={liters}
            onChange={(e) => setLiters(Number(e.target.value))}
            className="w-full accent-teal-700"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>20 L (Ember)</span>
            <span>500 L (Toren Kecil)</span>
            <span>1000 L</span>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Tingkat Kekeruhan Air
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(["RINGAN", "SEDANG", "PEKAT"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setTurbidity(level)}
                className={`cursor-pointer rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                  turbidity === level
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-teal-900/10 bg-teal-50/70 p-4 sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-semibold uppercase text-teal-800">
            Kebutuhan Tawas
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">
            {alumGrams} g
          </p>
          <p className="text-xs text-slate-600">
            ± {alumTeaspoons} sendok teh rata
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase text-teal-800">
            Waktu Pengendapan
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">
            {settlingMinutes} menit
          </p>
          <p className="text-xs text-slate-600">
            Aduk merata 1 menit lalu diamkan
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase text-teal-800">
            Langkah Akhir
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-900">
            <Droplets className="h-4 w-4 text-teal-700" />
            Pindahkan Air Bening Atas
          </p>
          <p className="text-xs text-slate-600">
            Rebus hingga mendidih sebelum diminum.
          </p>
        </div>
      </div>
    </SpotlightCard>
  );
}
