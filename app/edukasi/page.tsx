import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  ShieldCheck,
} from "lucide-react";
import AnimatedContent from "../../components/reactbits/AnimatedContent";
import BlurText from "../../components/reactbits/BlurText";
import SpotlightCard from "../../components/reactbits/SpotlightCard";
import FiltrationCalculator from "../../components/FiltrationCalculator";

const FILTER_LAYERS = [
  {
    layer: "Lapisan 1 (Paling Atas)",
    material: "Kain Kasa / Spons Kasar",
    role: "Menahan daun, lumut, dan partikel kotoran besar agar tidak cepat menyumbat pasir.",
    color: "bg-sky-100 border-sky-300 text-sky-900",
  },
  {
    layer: "Lapisan 2",
    material: "Pasir Halus / Pasir Silika (15–20 cm)",
    role: "Menyaring lumpur halus, kekeruhan, serta sebagian mikroorganisme.",
    color: "bg-amber-100 border-amber-300 text-amber-900",
  },
  {
    layer: "Lapisan 3",
    material: "Arang Aktif / Arang Batok Kelapa (10–15 cm)",
    role: "Menyerap bau tanah, bau kaporit berlebih, rasa aneh, dan zat warna kekuningan.",
    color: "bg-slate-800 border-slate-900 text-white",
  },
  {
    layer: "Lapisan 4",
    material: "Ijuk Aren (5–8 cm)",
    role: "Menahan butiran arang dan pasir agar tidak terbawa aliran ke bawah.",
    color: "bg-stone-200 border-stone-400 text-stone-900",
  },
  {
    layer: "Lapisan 5 (Paling Bawah)",
    material: "Kerikil & Batu Zeolit (10 cm)",
    role: "Menjaga celah aliran air tetap lancar ke pipa keluaran bersih.",
    color: "bg-teal-100 border-teal-300 text-teal-950",
  },
];

const PHYSICAL_GUIDE = [
  {
    indicator: "Kejernihan & Warna",
    normal: "Jernih, bening, tidak meninggalkan endapan.",
    action:
      "Jika keruh atau kecoklatan, endapkan dengan tawas dan saring lewat filter pasir-arang sebelum dipakai mencuci/mandi.",
  },
  {
    indicator: "Bau Air",
    normal: "Tidak berbau atau sedikit bau klorin ringan pasca disinfeksi.",
    action:
      "Bau besi/karat menandakan kandungan Fe tinggi (gunakan aerasi + arang aktif). Bau menyengat/busuk wajib segera dilaporkan ke PAMSIMAS.",
  },
  {
    indicator: "Rasa & pH",
    normal: "Tawar/normal, pH 6,5 – 8,5.",
    action:
      "Air yang terasa pahit, asam, atau berasa logam tidak boleh langsung dikonsumsi meski sudah direbus.",
  },
];

export default function EdukasiPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Edukasi &amp; Panduan Warga
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          <BlurText text="Tips & Metode Filtrasi Air Sederhana Rumah Tangga" />
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Panduan praktis menyaring air sumur atau PAM saat kondisi keruh
          mendadak, lengkap dengan takaran aman dan standar pengecekan fisik.
        </p>
      </div>

      {/* Interactive Calculator */}
      <AnimatedContent>
        <FiltrationCalculator />
      </AnimatedContent>

      {/* Layered Filter Guide */}
      <AnimatedContent delay={0.05}>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <SpotlightCard className="p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-5 w-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Susunan Filter Air Bertingkat (Drum / Pipa PVC)
              </h2>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-slate-600">
              Susun media penyaring dari atas ke bawah dalam wadah bersih
              berkran di bagian dasar. Cuci bersih pasir, arang, dan kerikil
              sebelum dipasang.
            </p>

            <div className="space-y-2.5">
              {FILTER_LAYERS.map((item) => (
                <div
                  key={item.layer}
                  className={`rounded-xl border px-4 py-3 ${item.color}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[11px] font-bold uppercase opacity-80">
                      {item.layer}
                    </span>
                    <span className="text-xs font-bold">{item.material}</span>
                  </div>
                  <p className="mt-1 text-xs opacity-90">{item.role}</p>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <div className="space-y-4 lg:col-span-5">
            <SpotlightCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Disinfeksi Aman untuk Air Minum
                </h2>
              </div>
              <ul className="space-y-2.5 text-xs leading-relaxed text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Perebusan:</strong> Didihkan air hasil saringan
                    minimal 1–3 menit setelah bergolak penuh untuk mematikan
                    bakteri dan virus.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Aerasi Sederhana:</strong> Untuk air sumur berbau
                    besi, kucurkan air melalui pancuran berlubang ke bak
                    terbuka agar oksigen mengikat zat besi sebelum disaring.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Perawatan Media:</strong> Bilas spons dan ganti
                    arang aktif setiap 1–2 bulan agar bau tidak kembali muncul.
                  </span>
                </li>
              </ul>
            </SpotlightCard>

            <SpotlightCard
              className="p-5 sm:p-6"
              spotlightColor="rgba(244, 63, 94, 0.12)"
            >
              <div className="mb-2 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-rose-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Kapan Harus Melapor ke PAMSIMAS?
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                Jika air tiba-tiba mati lebih dari 4 jam, berwarna coklat pekat
                atau kehijauan, berbau menyengat, atau terjadi kebocoran pipa
                distribusi di jalan, segera buat laporan agar petugas menindak
                sumber utamanya.
              </p>
              <Link
                href="/laporan"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Buka Form Pelaporan Kendala
              </Link>
            </SpotlightCard>
          </div>
        </section>
      </AnimatedContent>

      {/* Physical Indicator Reference */}
      <AnimatedContent delay={0.1}>
        <section className="rounded-2xl border border-cyan-900/10 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-teal-700" />
            <h2 className="text-lg font-bold text-slate-900">
              Panduan Membaca Indikator Fisik Air di Rumah
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PHYSICAL_GUIDE.map((item) => (
              <div
                key={item.indicator}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  {item.indicator}
                </div>
                <p className="mt-2 text-xs text-emerald-800">
                  <strong>Normal:</strong> {item.normal}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  <strong>Penanganan:</strong> {item.action}
                </p>
              </div>
            ))}
          </div>
        </section>
      </AnimatedContent>
    </div>
  );
}
