"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

interface GuideItem {
  id: string;
  category: "KERUH" | "KAPORIT" | "BESI" | "TUNGGU";
  categoryLabel: string;
  title: string;
  whenToUse: string;
  steps: string[];
}

const GUIDES: GuideItem[] = [
  {
    id: "keruh-lumpur",
    category: "KERUH",
    categoryLabel: "Air Keruh / Lumpur",
    title: "Pengendapan Tawas & Penyaringan Pasir-Arang",
    whenToUse:
      "Saat status air Kuning/Merah akibat hujan deras, lumpur, atau setelah pipa baru dibilas.",
    steps: [
      "Tampung air baku di ember/toren terpisah (hitung dosis tawas di kalkulator di atas).",
      "Aduk rata selama 1 menit lalu diamkan 30–60 menit hingga lumpur mengendap di dasar.",
      "Tuang perlahan air jernih bagian atas ke filter bertingkat pasir-arang, lalu rebus sebelum diminum.",
    ],
  },
  {
    id: "bau-kaporit",
    category: "KAPORIT",
    categoryLabel: "Waspada / Bau Kaporit",
    title: "Menghilangkan Bau Kaporit Setelah Klorinasi Tandon",
    whenToUse:
      "Saat status air Kuning (Waspada) dengan keterangan Berbau Kaporit pasca pemeliharaan tandon.",
    steps: [
      "Tampung air dalam wadah terbuka selama 2–4 jam agar sisa gas klorin menguap alami.",
      "Jika bau masih terasa, lewatkan air melalui lapisan arang aktif/arang batok kelapa.",
      "Air yang sudah hilang baunya aman untuk mandi/mencuci dan rebus mendidih untuk minum.",
    ],
  },
  {
    id: "bau-besi",
    category: "BESI",
    categoryLabel: "Bau Besi / Tanah",
    title: "Aerasi Pancuran untuk Air Sumur Berbau Besi",
    whenToUse:
      "Saat status air Merah (Perlu Perhatian) karena bau karat/besi atau air menjadi kekuningan setelah didiamkan.",
    steps: [
      "Kucurkan air dari selang/pipa berlubang ke bak penampung terbuka agar oksigen mengikat zat besi.",
      "Biarkan endapan karat terbentuk selama 30–60 menit.",
      "Saring air melalui susunan pasir silika, arang aktif, dan kerikil sebelum digunakan.",
    ],
  },
  {
    id: "menunggu-perbaikan",
    category: "TUNGGU",
    categoryLabel: "Menunggu Perbaikan",
    title: "Langkah Darurat Saat Menunggu Penanganan PAMSIMAS",
    whenToUse:
      "Ketika laporan kendala sedang berstatus Menunggu atau Diproses, atau saat jadwal pengurasan berlangsung.",
    steps: [
      "Pisahkan air bersih cadangan khusus untuk memasak dan minum keluarga.",
      "Pantau pembaruan status tiket Anda secara berkala di menu Lapor Kendala.",
      "Gunakan air hasil filtrasi rumah tangga hanya setelah melalui pengendapan dan perebusan penuh.",
    ],
  },
];

const CATEGORIES = [
  { id: "ALL", label: "Semua Kondisi" },
  { id: "KERUH", label: "Air Keruh" },
  { id: "KAPORIT", label: "Bau Kaporit" },
  { id: "BESI", label: "Bau Besi / Tanah" },
  { id: "TUNGGU", label: "Menunggu Perbaikan" },
] as const;

export default function EdukasiGuidesClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter((g) => {
      if (category !== "ALL" && g.category !== category) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.whenToUse.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q) ||
        g.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Cari Panduan Penanganan Air di Rumah
          </h2>
          <p className="text-xs text-slate-500">
            Pilih kondisi air atau ketik kata kunci (mis. kaporit, keruh, besi,
            tawas).
          </p>
        </div>

        <label className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs md:w-72">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari panduan filtrasi..."
            className="w-full bg-transparent outline-none"
          />
        </label>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
              category === cat.id
                ? "border-[#0f4c81] bg-[#0f4c81] text-white"
                : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          Tidak ada panduan yang cocok dengan kata kunci &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-md border border-slate-200 bg-slate-50 p-4"
            >
              <span className="inline-block rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#0f4c81]">
                {item.categoryLabel}
              </span>
              <h3 className="mt-2 text-sm font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{item.whenToUse}</p>
              <ol className="mt-2.5 list-decimal space-y-1 pl-4 text-xs text-slate-700">
                {item.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
