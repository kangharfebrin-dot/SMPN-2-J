# Website Resmi & CMS SMP Negeri 2 Juwangi

Aplikasi web resmi dan Sistem Manajemen Konten (CMS) internal untuk **SMP Negeri 2 Juwangi** (NPSN: `20308482`), Desa Kayen, Kecamatan Juwangi, Kabupaten Boyolali, Provinsi Jawa Tengah.

## Ringkasan Teknologi

- **Framework:** Next.js 16 (App Router) + React 19
- **Bahasa:** TypeScript (strict mode)
- **Styling & Desain:** Tailwind CSS v4 dengan design tokens pada `src/app/globals.css` mengacu `docs/DESIGN.md`
- **Database & ORM:** PostgreSQL + Prisma ORM (`prisma/schema.prisma`)
- **Validasi & Keamanan:** Zod, `sanitize-html`, hashing password `node:crypto` `scrypt`, sesi stateful cookie `HttpOnly`, rate limiter berbasis database, validasi upload magic-bytes, dan header keamanan HTTP / CSP
- **Pengujian:** Vitest (unit & integrasi) dan Playwright (E2E desktop & mobile)

## Struktur Dokumentasi

- `AGENTS.md` — Aturan inti tata kelola proyek dan privasi
- `docs/PRD.md` — Kebutuhan produk dan batas ruang lingkup
- `docs/CONTENT.md` — Sumber data tunggal fakta sekolah terverifikasi
- `docs/DESIGN.md` — Pedoman palet warna, tipografi, dan komponen UI
- `docs/ARCHITECTURE.md` — Arsitektur sistem dan lingkungan
- `docs/API-AND-DATABASE.md` — Daftar tabel database, RBAC, dan endpoint API aktual
- `docs/DEPLOYMENT-BACKUP-GUIDE.md` — Panduan deployment, environment, backup, dan uji pemulihan
- `docs/FINAL-IMPLEMENTATION-REPORT.md` — Laporan akhir implementasi dan status penerimaan

## Menjalankan Secara Lokal

1. Salin `.env.example` menjadi `.env` dan sesuaikan nilai variabelnya.
2. Instal dependensi:

```bash
npm install
```

3. Jika PostgreSQL eksternal belum terpasang di mesin lokal, jalankan server PostgreSQL lokal berbasis PGlite pada terminal terpisah:

```bash
npm run db:local   # atau: npm run db:local-pg
```

4. Generate Prisma Client, jalankan migrasi, dan isi data awal non-fiktif (role, permission, kategori berita, serta profil kanonis sesuai `docs/CONTENT.md`):

```bash
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

5. Buat akun Super Admin pertama menggunakan variabel environment sekali pakai (jangan simpan password ke repository):

```powershell
$env:BOOTSTRAP_ADMIN_NAME="Nama Pengelola"
$env:BOOTSTRAP_ADMIN_EMAIL="admin@domain-resmi"
$env:BOOTSTRAP_ADMIN_PASSWORD="KataSandiKuat#Minimal12Karakter"
npm run bootstrap:admin
Remove-Item Env:BOOTSTRAP_ADMIN_PASSWORD
```

6. Jalankan aplikasi pengembangan:

```bash
npm run dev
```

## Perintah Pemeriksaan, Pengujian, dan Backup

```bash
npm run lint           # Pemeriksaan ESLint & aksesibilitas
npm run typecheck      # Pemeriksaan TypeScript strict
npm test               # Unit test + integration test Vitest
npm run test:e2e       # End-to-end test Playwright (desktop & mobile)
npm run build          # Build produksi Next.js
npm run backup:export  # Ekspor snapshot database + upload beserta SHA-256
npm run backup:verify  # Uji pemulihan non-destruktif pada DB terisolasi
```

## Tata Kelola Data Sekolah

Sesuai `AGENTS.md` dan `docs/CONTENT.md`, website publik tidak menampilkan statistik siswa/guru, nama kepala sekolah, daftar guru, prestasi, program, maupun jadwal PPDB rekaan. Seluruh data yang masih menunggu pengesahan sekolah disembunyikan atau menampilkan empty state informatif hingga dilengkapi dan disetujui pengelola melalui panel `/admin`.
