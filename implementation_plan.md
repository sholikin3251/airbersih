# Rencana Implementasi (Diperbarui) — AirBersih

## Deskripsi Tujuan
Membangun **AirBersih — Portal Pemantauan Kualitas Air Bersih dan Sumur Warga**, platform web full-stack berbasis **Next.js 16.5.0** (App Router dengan `cacheComponents: true` & `partialPrefetching: true`), **React 19**, **Tailwind CSS v4**, **Neon Serverless PostgreSQL** (integrasi Vercel), dan komponen animasi/UI **React Bits (`reactbits.dev`)**.

Aplikasi mendukung dua aktor utama (**Pengelola Water Supply/PAMSIMAS Desa** dan **Warga Konsumen**) dengan 4 fitur MVP:
1. Pencatatan berkala indikator fisik air (**Bau, Warna, Rasa, Kejernihan, pH, tanggal cek**).
2. Jadwal rutin pengurasan dan pemeliharaan tandon/sumur publik.
3. Form pelaporan & pelacakan kendala pasokan air (air mati, keruh, bau/warna, kebocoran pipa).
4. Tips dan edukasi metode filtrasi air sederhana untuk rumah tangga + kalkulator dosis penjernihan interaktif.

---

## Keputusan Desain & Kebutuhan Konfigurasi

> [!IMPORTANT]
> **Koneksi Database Neon di Vercel (`DATABASE_URL`)**:
> Aplikasi akan menggunakan `@neondatabase/serverless` + `drizzle-orm` (PostgreSQL). Di Vercel, variabel lingkungan `DATABASE_URL` (atau `POSTGRES_URL`) otomatis tersedia setelah Anda menghubungkan storage/integrasi **Neon Postgres** ke proyek Vercel.
> Untuk menjalankan migrasi (`drizzle-kit push`), *seed* data awal, dan verifikasi penuh secara lokal, kita memerlukan connection string Neon (`DATABASE_URL=postgresql://...`) di file `.env.local`. Anda dapat memberikannya saat tahap eksekusi, atau saya dapat membangun seluruh kode aplikasi + verifikasi `tsc`/`lint`/`build` terlebih dahulu lalu menjalankan push skema & seed begitu `DATABASE_URL` diisi.

> [!NOTE]
> **Desain Visual React Bits (`reactbits.dev`)**:
> Antarmuka mengusung palet **Tirta Bersih** (latar cerah biru-es `#F4FAFC`, permukaan kaca/kartu bersih `#FFFFFF`, aksen teal `#0D7A8A` & cyan `#0891B2`) dipadukan dengan komponen TS + Tailwind bergaya **React Bits** (`motion` + Canvas/CSS):
> - `Waves`: Latar belakang gelombang air interaktif pada hero dashboard & halaman autentikasi.
> - `BlurText`: Animasi tipografi judul halaman yang tajam dari blur.
> - `CountUp`: Animasi angka KPI statistik sumber air & laporan secara halus.
> - `SpotlightCard`: Kartu sumber air & modul fitur dengan sorotan cahaya mengikuti kursor.
> - `AnimatedContent`: Animasi kemunculan daftar log, jadwal, dan laporan saat digulir.
> - `ShinyText` & `PillNav`: Navigasi utama bergaya pil modern serta label status PAMSIMAS yang dinamis.

> [!NOTE]
> **Kesesuaian Next.js 16.5 (`cacheComponents: true`)**:
> - Query baca publik di-cache dengan `'use cache'` + `cacheTag(...)` + `cacheLife('minutes')`, dan di-refresh instan pasca-mutasi memakai `updateTag(...)` di Server Actions.
> - Pembacaan sesi pengguna (`cookies()`) diisolasi dalam batas `<Suspense>` agar prarendering *static shell* lolos `next build` tanpa galat `blocking-route`.

---

## Arsitektur & Skema Database (Neon PostgreSQL + Drizzle ORM)

```mermaid
erDiagram
    users ||--o{ quality_logs : "mencatat"
    users ||--o{ maintenance_schedules : "ditugaskan"
    users ||--o{ outage_reports : "melapor / menangani"
    water_sources ||--o{ quality_logs : "memiliki log"
    water_sources ||--o{ maintenance_schedules : "dijadwalkan"
    water_sources ||--o{ outage_reports : "dilaporkan"

    users {
        serial id PK
        text name
        text email UK
        text password_hash
        text role "PENGELOLA | WARGA"
        text rt_rw
        text phone
        timestamp created_at
    }

    water_sources {
        serial id PK
        text code UK
        text name
        text type "SUMUR_WARGA | SUMUR_PUBLIK | TANDON_BERSAMA | PAM_DESA"
        text location
        text rt_rw
        integer capacity_liters
        text status "LAYAK | WASPADA | TERKENDALA | PEMELIHARAAN"
        timestamp created_at
    }

    quality_logs {
        serial id PK
        integer water_source_id FK
        integer checked_by_id FK
        doublePrecision ph
        text clarity "JERNIH | AGAK_KERUH | KERUH"
        text odor "TIDAK_BERBAU | BAU_KLORIN | BAU_TANAH | BAU_BESI | BAU_MENYENGAT"
        text color "BENING | KEKUNINGAN | KECOKLATAN | KEHIJAUAN"
        text taste "NORMAL | HAMBAR | PAHIT_ASAM | BERASA_LOGAM"
        text overall_status "LAYAK | PERLU_TINDAKAN | TIDAK_LAYAK"
        text notes
        timestamp check_date
        timestamp created_at
    }

    maintenance_schedules {
        serial id PK
        integer water_source_id FK
        integer assigned_to_id FK
        text title
        text task_type "PENGURASAN_TANDON | PEMBERSIHAN_SUMUR | KLORINASI | PERBAIKAN_PIPA"
        timestamp scheduled_date
        integer frequency_days
        text status "TERJADWAL | BERLANGSUNG | SELESAI | DIBATALKAN"
        text impact_notice
        text completion_notes
        timestamp completed_at
        timestamp created_at
    }

    outage_reports {
        serial id PK
        integer water_source_id FK
        integer reporter_id FK
        text reporter_name
        text location_detail
        text issue_type "AIR_MATI | AIR_KERUH | BAU_WARNA | KEBOCORAN_PIPA | TEKANAN_LEMAH"
        text severity "RENDAH | SEDANG | DARURAT"
        text description
        text status "MENUNGGU | DIPROSES | SELESAI"
        text resolution_notes
        integer handled_by_id FK
        timestamp resolved_at
        timestamp created_at
    }
```

### Aturan Penilaian Kelayakan Air (`lib/quality-rules.ts`)
- **`TIDAK_LAYAK`**: `clarity === 'KERUH'`, atau `odor === 'BAU_MENYENGAT'`, atau `color` di `['KECOKLATAN', 'KEHIJAUAN']`, atau `taste` di `['PAHIT_ASAM', 'BERASA_LOGAM']`, atau `ph < 6.0` / `ph > 9.0`.
- **`PERLU_TINDAKAN`**: `clarity === 'AGAK_KERUH'`, atau `odor` di `['BAU_TANAH', 'BAU_BESI']`, atau `color === 'KEKUNINGAN'`, atau `ph < 6.5` / `ph > 8.5`.
- **`LAYAK`**: Indikator normal (`JERNIH`, `BENING`, `NORMAL`, `TIDAK_BERBAU` / `BAU_KLORIN`, `pH 6.5–8.5`).

---

## Perubahan yang Diusulkan

### 1. Dependensi & Konfigurasi Neon / Vercel
#### [MODIFY] [package.json](file:///d:/pemograman_lanjut/airbersih/package.json)
- Menambahkan dependencies: `@neondatabase/serverless`, `drizzle-orm`, `motion`, `lucide-react`.
- Menambahkan devDependencies: `drizzle-kit`, `tsx`.
- Menambahkan skrip: `"db:push": "drizzle-kit push"`, `"db:seed": "tsx db/seed.ts"`.

#### [NEW] `drizzle.config.ts` & `.env.example`
- Konfigurasi `drizzle-kit` untuk dialect `postgresql` mengarah ke `db/schema.ts` dan membaca `DATABASE_URL` (fallback `POSTGRES_URL`).
- `.env.example` berisi template `DATABASE_URL` dan `AUTH_SECRET`.

#### [MODIFY] [.gitignore](file:///d:/pemograman_lanjut/airbersih/.gitignore)
- Memastikan `.env*.local` dan file rahasia tetap terabaikan.

---

### 2. Lapisan Database Neon, Autentikasi & Domain
#### [NEW] `db/schema.ts`
- Definisi tabel PostgreSQL Drizzle untuk `users`, `waterSources`, `qualityLogs`, `maintenanceSchedules`, `outageReports` beserta relasi dan tipe inferensi (`$inferSelect`, `$inferInsert`).

#### [NEW] `db/index.ts`
- Inisialisasi klien HTTP serverless Neon (`neon(connectionString)`) + `drizzle(sql, { schema })` yang kompatibel penuh dengan Vercel Serverless Functions & Next.js App Router.
- Helper `ensureSeeded()` idempoten agar saat tabel masih kosong di database Neon baru, data contoh Desa Tirta Mulya otomatis terisi pada permintaan pertama (selain bisa dijalankan via `npm run db:seed`).

#### [NEW] `db/seed.ts`
- Data awal realistis:
  - 2 akun demo (`pengelola@airbersih.desa.id` sebagai `PENGELOLA`, `warga@airbersih.desa.id` sebagai `WARGA`).
  - 5 sumber air (`Tandon Bersama RW 01`, `Sumur Publik Balai Desa`, `PAM PAMSIMAS Blok Timur`, `Sumur Warga RT 03`, `Tandon Bukit Hijau`).
  - Riwayat inspeksi kualitas air (`quality_logs`) untuk tren pH & kejernihan.
  - Jadwal pengurasan rutin (`maintenance_schedules`) termasuk yang akan datang & selesai.
  - Laporan kendala warga (`outage_reports`) dengan status `MENUNGGU`, `DIPROSES`, dan `SELESAI`.

#### [NEW] `lib/quality-rules.ts` & `lib/types.ts`
- Logika kalkulasi kelayakan air, label/enum Bahasa Indonesia, serta tipe data UI.

#### [NEW] `lib/auth.ts`
- Hash kata sandi dengan `node:crypto` (`scryptSync` + `timingSafeEqual`) dan token cookie HTTP-only bertanda tangan HMAC-SHA256.
- `getCurrentUser()` & `requireUser(role?)` untuk proteksi di seluruh Server Actions.

#### [NEW] `lib/queries.ts` & `lib/actions.ts`
- Fungsi query ter-cache (`'use cache'`, `cacheTag`, `cacheLife`) dan Server Actions (`updateTag`) untuk seluruh operasi CRUD:
  - Login, Register, Demo Role Switch, Logout.
  - Tambah sumber air & catat pemeriksaan kualitas air (`PENGELOLA`).
  - Buat jadwal pengurasan & perbarui status + buat siklus jadwal rutin berikutnya (`PENGELOLA`).
  - Kirim laporan kendala air mati/keruh (`WARGA` & `PENGELOLA`) serta tindak lanjut penyelesaian laporan (`PENGELOLA`).

---

### 3. Sistem Desain & Komponen React Bits (`reactbits.dev`)
#### [MODIFY] [app/layout.tsx](file:///d:/pemograman_lanjut/airbersih/app/layout.tsx) & [app/globals.css](file:///d:/pemograman_lanjut/airbersih/app/globals.css)
- Bahasa `lang="id"`, metadata **AirBersih — Portal Pemantauan Kualitas Air Bersih & Sumur Warga**, tipografi `Geist` + `tabular-nums`, dan palet tema **Tirta Bersih** di Tailwind v4.

#### [NEW] `components/reactbits/`
Implementasi komponen React Bits (TypeScript + Tailwind + `motion`):
- `Waves.tsx`: Latar gelombang cairan interaktif berbasis Canvas untuk hero section.
- `BlurText.tsx`: Efek kemunculan teks judul dari blur ke fokus.
- `CountUp.tsx`: Counter animasi untuk angka KPI dashboard.
- `SpotlightCard.tsx`: Kartu dengan efek sorotan radial mengikuti posisi kursor.
- `AnimatedContent.tsx`: Wrapper animasi masuk saat elemen masuk viewport.
- `ShinyText.tsx`: Teks beraksen kilau halus untuk badge status PAMSIMAS / pengumuman.

#### [NEW] `components/Navbar.tsx`, `components/UserMenu.tsx`, `components/StatusBadge.tsx`
- Navigasi bergaya *floating pill* (`PillNav` style) yang responsif untuk desktop dan seluler, menu peran aktif dalam `<Suspense>`, dan badge status semantik yang seragam.

---

### 4. Halaman Fitur Utama (MVP)
#### [MODIFY] [app/page.tsx](file:///d:/pemograman_lanjut/airbersih/app/page.tsx)
- **Hero React Bits (`Waves` + `BlurText`)** menampilkan ringkasan kondisi air desa terkini & CTA cepat.
- **4 Kartu KPI (`SpotlightCard` + `CountUp`)**: Sumber Layak, Perlu Tindakan/Kendala, Jadwal Pengurasan Terdekat, Laporan Aktif.
- **Grid Status Sumber Air Terkini**: Menampilkan kondisi pH, Kejernihan, Bau, Warna, Rasa, dan tanggal cek terakhir setiap tandon/sumur.
- **Sorotan Jadwal Pengurasan & Laporan Warga Terbaru**.

#### [NEW] `app/kualitas/page.tsx` & `components/QualityClient.tsx`
- Tren pH & Kejernihan per sumber air (grafik SVG bersih).
- Tabel/daftar riwayat `QualityLogs` dengan filter sumber air & kelayakan.
- Form **Catat Pemeriksaan Kualitas Air** (Bau, Warna, Rasa, Kejernihan, pH, Tanggal Cek) & **Tambah Sumber Air** khusus `PENGELOLA`.

#### [NEW] `app/jadwal/page.tsx` & `components/ScheduleClient.tsx`
- Daftar jadwal pengurasan tandon & pemeliharaan sumur publik beserta hitung mundur hari dan info dampak pasokan (`impact_notice`).
- Form buat jadwal rutin & tombol ubah status (`Mulai`, `Selesai + Buat Siklus Berikutnya`, `Batalkan`) khusus `PENGELOLA`.

#### [NEW] `app/laporan/page.tsx` & `components/OutageReportClient.tsx`
- Form pelaporan kendala pasokan (**Air Mati**, **Air Keruh**, **Berbau/Berwarna**, **Kebocoran Pipa**, **Tekanan Lemah**) dengan urgensi & lokasi detail.
- Pelacakan progres laporan (`Menunggu` → `Diproses` → `Selesai`) + panel tindak lanjut untuk `PENGELOLA`.

#### [NEW] `app/edukasi/page.tsx` & `components/FiltrationCalculator.tsx`
- Panduan visual susunan filter bertingkat sederhana rumah tangga (Kerikil, Pasir Halus, Arang Aktif, Ijuk/Spons) dengan diagram SVG.
- Panduan koagulasi tawas/biji kelor, disinfeksi perebusan/klorinasi, dan panduan membaca indikator fisik air.
- **Kalkulator Dosis Penjernihan Air Rumah Tangga** (interaktif berdasarkan volume wadah liter).

#### [NEW] `app/masuk/page.tsx` & `app/daftar/page.tsx`
- Halaman masuk & daftar akun dengan latar `Waves`, formulir kredensial, dan tombol **Masuk Cepat Demo** (`Pengelola PAMSIMAS` & `Warga Konsumen`).

---

## Rencana Verifikasi

### Pengujian Otomatis & Build
1. **Typecheck & Lint**:
   - `npx tsc --noEmit`
   - `npm run lint`
2. **Push Skema & Seed ke Neon Postgres**:
   - `npx drizzle-kit push` (memerlukan `DATABASE_URL` di `.env.local`)
   - `npm run db:seed`
3. **Production Build**:
   - `npm run build` (memastikan seluruh rute lolos `cacheComponents` & `partialPrefetching` tanpa error).

### Verifikasi Manual & End-to-End
1. Menjalankan `npm run dev` / `npm run start` dan memeriksa seluruh rute (`/`, `/kualitas`, `/jadwal`, `/laporan`, `/edukasi`, `/masuk`, `/daftar`) di browser/HTTP check.
2. Menguji alur **Warga Konsumen**: melihat kondisi air, mengecek jadwal pengurasan tandon, mengirim laporan air keruh/mati di `/laporan`, dan memakai kalkulator di `/edukasi`.
3. Menguji alur **Pengelola PAMSIMAS**: mencatat pemeriksaan indikator fisik air baru di `/kualitas`, menandai pengurasan selesai (plus jadwal berikutnya otomatis) di `/jadwal`, dan memperbarui status laporan warga di `/laporan` hingga tersimpan permanen di Neon Postgres.
