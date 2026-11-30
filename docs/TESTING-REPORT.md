# Laporan Pengujian (`TESTING-REPORT.md`)

- **Tanggal Pengujian:** 29 November 2026
- **Lingkungan Uji:** Windows, Node.js `v24.20.0`, PostgreSQL Lokal PGlite (`127.0.0.1:54329`), Next.js Production Server (`next start -p 3100`).

## Ringkasan Hasil Pengujian Aktual

Seluruh perintah berikut dijalankan secara langsung setelah seluruh perubahan kode selesai:

| Pemeriksaan | Perintah | Hasil | Detail |
| --- | --- | --- | --- |
| **ESLint** | `npm run lint` | **PASS** | 0 error, 0 warning |
| **TypeScript** | `npm run typecheck` | **PASS** | `tsc --noEmit` — 0 error |
| **Unit Test** | `npm run test:unit` | **PASS** | 3 file (`security.test.ts`, `workflow-and-permissions.test.ts`, `http-and-security.test.ts`), **17/17 lulus** |
| **Integration Test** | `npm run test:integration` | **PASS** | 1 file (`db-and-workflow.test.ts`), **4/4 lulus** terhadap PostgreSQL lokal |
| **Production Build** | `npm run build` | **PASS** | `next build` (Turbopack) kompilasi sukses (36 static/dynamic routes) |
| **E2E Test** | `npm run test:e2e` | **PASS** | Playwright (`desktop-chromium` & `mobile-chromium`), **10/10 lulus** dalam 25.9s |

## Cakupan Pengujian E2E

1. Verifikasi halaman beranda publik dengan identitas sekolah terverifikasi (`NPSN 20308482`), zero horizontal overflow, dan nihil error konsol (Desktop & Mobile).
2. Navigasi seluruh rute publik prioritas dan halaman 404 (Desktop & Mobile).
3. Pengiriman formulir aspirasi publik dengan validasi persetujuan privasi (Desktop & Mobile).
4. Penolakan akses anonim ke `/admin/dashboard` dan `/api/admin/*` (`401`) (Desktop & Mobile).
5. Alur editorial multi-role penuh: Kontributor (dilarang terbit langsung `403`) → Editor (minta revisi → setuju) → Super Admin (terbit) → tayang di `/berita`, serta unggah media privat dan penolakan akses publik (`403`) (Desktop & Mobile).
