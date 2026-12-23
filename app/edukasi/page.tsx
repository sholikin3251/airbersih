import Link from "next/link";
import { AlertCircle, CheckCircle2, Flame, Layers } from "lucide-react";
import EdukasiGuidesClient from "../../components/EdukasiGuidesClient";
import FiltrationCalculator from "../../components/FiltrationCalculator";

const FILTER_LAYERS = [
  {
    no: "01",
    material: "Kain Kasa / Spons Kasar (Atas)",
    thickness: "3 – 5 cm",
    role: "Menahan daun, lumut, dan kotoran kasar agar lapisan pasir tidak cepat buntu.",
  },
  {
    no: "02",
    material: "Pasir Halus / Pasir Silika",
    thickness: "15 – 20 cm",
    role: "Menyaring lumpur halus, kekeruhan, dan partikel tersuspensi.",
  },
  {
    no: "03",
    material: "Arang Aktif / Arang Batok Kelapa",
    thickness: "10 – 15 cm",
    role: "Menyerap bau tanah, bau kaporit berlebih, rasa logam, dan warna kekuningan.",
  },
  {
    no: "04",
    material: "Ijuk Aren",
    thickness: "5 – 8 cm",
    role: "Pembatas agar butiran arang dan pasir tidak turun menyumbat kerikil.",
  },
  {
    no: "05",
    material: "Kerikil & Batu Zeolit (Dasar)",
    thickness: "10 cm",
    role: "Menjaga rongga aliran air tetap lancar menuju pipa kran keluaran.",
  },
];

const PHYSICAL_GUIDE = [
  {
    indicator: "Kejernihan & Warna",
    normal: "Jernih, bening, tanpa endapan.",
    action:
      "Endapkan dahulu dengan tawas 30–60 menit, lalu alirkan melalui saringan pasir-arang.",
  },
  {
    indicator: "Bau Air",
    normal: "Tidak berbau atau bau klorin ringan.",
    action:
      "Bau besi diatasi dengan aerasi (kucuran terbuka) + arang aktif. Bau busuk/menyengat wajib dilaporkan.",
  },
  {
    indicator: "Rasa & pH",
    normal: "Tawar/normal, pH 6,5 – 8,5.",
    action:
      "Air yang terasa pahit, asam, atau berasa logam tidak layak diminum meski sudah direbus.",
  },
];

export default function EdukasiPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
          Panduan Teknis Warga
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Metode Filtrasi Air Sederhana untuk Rumah Tangga
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Panduan praktis penjernihan air sumur atau PAM ketika keruh mendadak,
          lengkap dengan susunan media filter dan acuan kelayakan fisik.
        </p>
      </div>

      {/* Interactive Calculator */}
      <FiltrationCalculator />

      {/* Searchable Home Filtration Guides */}
      <EdukasiGuidesClient />

      {/* Technical Cross-Section Diagram + Layers */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-8">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Layers className="h-4 w-4 text-[#0f4c81]" />
            <h2 className="text-sm font-bold text-slate-900">
              Diagram Penampang Filter Drum / Pipa Bertingkat
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Engineering Cross-Section SVG */}
            <div className="flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 p-4 md:col-span-5">
              <svg
                viewBox="0 0 220 310"
                className="h-auto w-full max-w-[210px]"
                role="img"
                aria-label="Penampang lapisan filter air bertingkat"
              >
                {/* Inlet arrow */}
                <text
                  x="110"
                  y="16"
                  textAnchor="middle"
                  className="fill-slate-700 text-[10px] font-semibold"
                >
                  Air Baku Masuk
                </text>
                <path
                  d="M110 22 L110 38 M105 33 L110 39 L115 33"
                  stroke="#0f4c81"
                  strokeWidth="2"
                  fill="none"
                />

                {/* Drum body */}
                <rect
                  x="42"
                  y="42"
                  width="136"
                  height="226"
                  rx="4"
                  fill="#ffffff"
                  stroke="#334155"
                  strokeWidth="2"
                />

                {/* Water head */}
                <rect x="44" y="48" width="132" height="24" fill="#dbeafe" />
                <text
                  x="110"
                  y="64"
                  textAnchor="middle"
                  className="fill-[#0f4c81] text-[9px] font-semibold"
                >
                  Genangan Air Baku
                </text>

                {/* Layer 1: Kasa/Spons */}
                <rect x="44" y="72" width="132" height="22" fill="#e0f2fe" />
                <text
                  x="110"
                  y="86"
                  textAnchor="middle"
                  className="fill-slate-800 text-[9px] font-semibold"
                >
                  01. Kasa / Spons
                </text>

                {/* Layer 2: Pasir */}
                <rect x="44" y="94" width="132" height="48" fill="#fef3c7" />
                <text
                  x="110"
                  y="121"
                  textAnchor="middle"
                  className="fill-amber-950 text-[9px] font-semibold"
                >
                  02. Pasir Silika (15-20 cm)
                </text>

                {/* Layer 3: Arang */}
                <rect x="44" y="142" width="132" height="44" fill="#334155" />
                <text
                  x="110"
                  y="167"
                  textAnchor="middle"
                  className="fill-white text-[9px] font-semibold"
                >
                  03. Arang Aktif (10-15 cm)
                </text>

                {/* Layer 4: Ijuk */}
                <rect x="44" y="186" width="132" height="28" fill="#d6d3d1" />
                <text
                  x="110"
                  y="203"
                  textAnchor="middle"
                  className="fill-stone-900 text-[9px] font-semibold"
                >
                  04. Ijuk Aren (5-8 cm)
                </text>

                {/* Layer 5: Kerikil */}
                <rect x="44" y="214" width="132" height="52" fill="#cbd5e1" />
                <text
                  x="110"
                  y="242"
                  textAnchor="middle"
                  className="fill-slate-900 text-[9px] font-semibold"
                >
                  05. Kerikil &amp; Zeolit (10 cm)
                </text>

                {/* Outlet pipe */}
                <path
                  d="M178 248 L206 248 L206 276"
                  stroke="#0f4c81"
                  strokeWidth="6"
                  fill="none"
                />
                <text
                  x="164"
                  y="294"
                  textAnchor="middle"
                  className="fill-[#0f4c81] text-[10px] font-bold"
                >
                  Air Saring Keluar →
                </text>
              </svg>
            </div>

            {/* Layer Specifications */}
            <div className="divide-y divide-slate-200 rounded-md border border-slate-200 md:col-span-7">
              {FILTER_LAYERS.map((item) => (
                <div key={item.no} className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      <span className="mr-1.5 font-mono text-[#0f4c81]">
                        {item.no}
                      </span>
                      {item.material}
                    </p>
                    <span className="font-mono text-[11px] text-slate-500">
                      {item.thickness}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Safety & Action */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Flame className="h-4 w-4 text-amber-700" />
              <h2 className="text-sm font-bold text-slate-900">
                Disinfeksi Air Minum
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>
                  <strong>Perebusan Wajib:</strong> Didihkan air hasil filtrasi
                  minimal 1–3 menit setelah bergolak sebelum diminum.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>
                  <strong>Aerasi Air Sumur:</strong> Untuk bau besi tinggi,
                  kucurkan air ke bak terbuka terlebih dahulu sebelum masuk
                  filter.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>
                  <strong>Ganti Media Berkala:</strong> Cuci spons mingguan dan
                  ganti arang aktif setiap 1–2 bulan.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-red-200 border-l-4 border-l-[#b91c1c] bg-white p-5">
            <div className="mb-2 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#b91c1c]" />
              <h2 className="text-sm font-bold text-slate-900">
                Kapan Harus Melapor?
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Segera buat laporan jika pasokan mati lebih dari 4 jam, air
              berwarna coklat pekat/hijau, berbau menyengat, atau ditemukan pipa
              bocor di lingkungan Anda.
            </p>
            <Link
              href="/laporan"
              className="mt-3 inline-block rounded-md bg-[#b91c1c] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#991b1b]"
            >
              Kirim Laporan Kendala
            </Link>
          </div>
        </div>
      </section>

      {/* Reference Table */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            Tabel Acuan Pemeriksaan Fisik Air di Rumah
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Indikator</th>
                <th className="px-5 py-2.5 font-semibold">Kondisi Normal</th>
                <th className="px-5 py-2.5 font-semibold">
                  Tindakan Penanganan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {PHYSICAL_GUIDE.map((row) => (
                <tr key={row.indicator}>
                  <td className="px-5 py-3 font-bold text-slate-900">
                    {row.indicator}
                  </td>
                  <td className="px-5 py-3 text-emerald-800">{row.normal}</td>
                  <td className="px-5 py-3 text-slate-600">{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
