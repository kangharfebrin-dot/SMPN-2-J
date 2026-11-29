# Changelog

## [0.1.0] - 2026-11-29

### Added
- Inisialisasi aplikasi full-stack Next.js 16 (App Router), TypeScript strict mode, Tailwind CSS v4, dan Prisma ORM untuk PostgreSQL.
- Implementasi design system berdasarkan `docs/DESIGN.md` (Deep Teal `#176B62`, Sage Green `#8DB9A5`, Warm White `#F8FAF7`, Soft Yellow `#E9BE58`, Dark Charcoal `#25352F`, Plus Jakarta Sans & Inter).
- Seluruh halaman publik prioritas dan layanan digital: Beranda (`/`), Profil dan 6 subhalaman (`/profil/*`), Guru (`/guru`), Akademik (`/akademik`), Program (`/program`), Kesiswaan dan subhalaman (`/kesiswaan/*`), Prestasi (`/prestasi`), Berita dan detail (`/berita`, `/berita/[slug]`), Pengumuman (`/pengumuman`, `/pengumuman/[slug]`), Agenda dengan tampilan daftar & kalender (`/agenda`), Galeri dengan Lightbox (`/galeri`, `/galeri/[slug]`), Informasi PPDB (`/ppdb`), Pusat Unduhan (`/unduhan`), FAQ (`/faq`), Formulir Aspirasi (`/aspirasi`), Kontak (`/kontak`), Pencarian (`/cari`), dan halaman kebijakan (`/kebijakan-privasi`, `/ketentuan-penggunaan`, `/aksesibilitas`).
- Skema database PostgreSQL terstruktur (`prisma/migrations/20261129015709_init/migration.sql`) beserta seed baseline non-fiktif (`prisma/seed.ts`) dan bootstrap Super Admin aman via environment sekali pakai (`scripts/bootstrap-admin.ts`).
- Sistem autentikasi sesi stateful berbasis cookie `HttpOnly`, hashing password `scrypt`, lockout akun otomatis setelah 5 kali gagal, rate limiter berbasis database, serta otorisasi server-side RBAC granular untuk 4 role (`super_admin`, `school_admin`, `editor`, `contributor`).
- Panel Admin CMS terintegrasi (`/admin`) dengan 19 modul operasional, workflow editorial 8 status, riwayat revisi & restore, Media Library terisolasi di luar `public/` dengan validasi magic-bytes, manajemen pengguna & role, notifikasi internal, audit log, dan ekspor backup.
- SEO & keamanan: `robots.ts`, `sitemap.ts`, canonical URL, Open Graph, JSON-LD `School` & `NewsArticle` berbasis data terverifikasi, slug redirect, `sanitize-html` anti-XSS, proteksi Origin CSRF, dan header keamanan HTTP / CSP.
- Suite pengujian Vitest (unit & integrasi), Playwright E2E (desktop & mobile), serta skrip backup & verifikasi pemulihan (`scripts/backup.ts`, `scripts/verify-restore.ts`).
