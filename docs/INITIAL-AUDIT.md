# Audit Awal Repository (`INITIAL-AUDIT.md`)

- **Tanggal Audit:** 29 November 2026
- **Proyek:** Website Resmi & CMS SMP Negeri 2 Juwangi (`SMPN-2-J`)
- **Stack:** Next.js 16.4.6 (App Router), React 19.2.0, TypeScript 5.8.3 (`strict: true`), Tailwind CSS 4.1.0, Prisma ORM 6.19.3, PostgreSQL (`@electric-sql/pglite` untuk lokal dev/test), Zod 4.6.7, Vitest 3.2.x, Playwright 1.65.x.

---

## 1. Ringkasan Kondisi Awal (Baseline)

Pemeriksaan awal sebelum restrukturisasi menunjukkan:

| Pemeriksaan | Status Baseline | Keterangan |
| --- | --- | --- |
| `npm run typecheck` | **PASS** | `tsc --noEmit` — 0 error |
| `npm run lint` | **PASS** | `eslint .` — 0 error, 0 warning |
| `npm run test:unit` | **PASS** | 2 file (`security.test.ts`, `workflow-and-permissions.test.ts`), 13/13 lulus |
| `npm run test:integration` | **BELUM DIJALANKAN** | Membutuhkan instance PostgreSQL lokal aktif + migrasi/seed |
| `npm run test:e2e` | **BELUM DIJALANKAN** | Membutuhkan build produksi + server PostgreSQL lokal aktif |

Secara fungsional, aplikasi sudah berjalan lengkap dan memiliki kontrol keamanan dasar yang baik (session cookie `HttpOnly`, `scrypt`, RBAC server-side, sanitasi HTML, validasi *magic bytes* upload, security headers). Namun, **pemisahan tanggung jawab arsitektur (Modular Monolith)** antara Presentation Layer, API Controller, Service Layer, dan Repository Layer belum konsisten diterapkan.

---

## 2. Temuan Audit Terperinci

### 2.1 Arsitektur Backend (Mixing Controller, Business Logic, & Data Access)

1. **Tidak adanya Repository Layer (`src/server/repositories/`)**
   - **Lokasi:** Seluruh direktori `src/app/api/**` dan `src/server/services/*`.
   - **Penyebab:** Query Prisma (`prisma.*`) dipanggil langsung di dalam API Route Handlers dan sebagian service.
   - **Dampak:** Sulit melakukan unit testing business logic tanpa database nyata, terjadi duplikasi query, dan batas antara HTTP transport dengan akses database kabur.
   - **Prioritas:** **Tinggi**
   - **Rekomendasi:** Buat `src/server/repositories/` per domain (`auth`, `news`, `pages`, `announcements`, `events`, `gallery`, `media`, `teachers`, `programs`, `users`, `system`, `public`) untuk mengenkapsulasi seluruh query Prisma.

2. **Business Logic Kompleks di Dalam API Route Handlers**
   - **Lokasi:**
     - `src/app/api/auth/login/route.ts` (rate limit, verifikasi password, lockout akun 5x gagal, pembuatan sesi, audit log, notifikasi keamanan).
     - `src/app/api/auth/change-password/route.ts`, `forgot-password/route.ts`, `reset-password/route.ts`, `me/route.ts`, `logout/route.ts`.
     - `src/app/api/admin/news/route.ts`, `news/[id]/route.ts`, `news/[id]/transition/route.ts`, `news/[id]/restore/route.ts`.
     - `src/app/api/admin/pages/**`, `announcements/**`, `events/**`, `users/**`, `media/**`, `documents/**`, `gallery/**`, `teachers/**`, `programs/**`, `extracurriculars/**`, `achievements/**`, `ppdb/route.ts`, `faqs/**`, `aspirations/**`, `roles/route.ts`, `settings/route.ts`, `notifications/route.ts`, `audit-logs/route.ts`, `backup/route.ts`.
     - `src/app/api/aspirations/route.ts`, `src/app/api/health/route.ts`, `src/app/api/media/[id]/route.ts`, `src/app/api/documents/[id]/download/route.ts`.
   - **Penyebab:** Fitur dibangun langsung di `route.ts` tanpa perantara service layer.
   - **Dampak:** Route handler menjadi tebal (rata-rata 70–150 baris), logika transaksi/audit/notifikasi tersebar, dan sulit digunakan ulang oleh Server Components.
   - **Prioritas:** **Tinggi**
   - **Rekomendasi:** Pindahkan business logic ke `src/server/services/<domain>/` sehingga `route.ts` hanya bertugas membaca request, memvalidasi input, memanggil guard/service, dan mengembalikan response standar.

3. **Server Components & Sitemap Mengakses `prisma` Secara Langsung**
   - **Lokasi:**
     - `src/app/(public)/page.tsx`
     - `src/app/(public)/berita/[slug]/page.tsx`
     - `src/app/(public)/pengumuman/[slug]/page.tsx`
     - `src/app/admin/(protected)/layout.tsx`
     - `src/app/admin/(protected)/dashboard/page.tsx`
     - `src/app/sitemap.ts`
   - **Penyebab:** Beberapa query kecil (increment `viewCount`, ambil notifikasi layout, hitung metrik dashboard, ambil slug sitemap) ditulis langsung di komponen halaman.
   - **Dampak:** Melanggar batas layer arsitektur di mana `src/app/` seharusnya hanya memanggil service.
   - **Prioritas:** **Sedang**
   - **Rekomendasi:** Pindahkan seluruh akses data tersebut ke service terkait (`news-service`, `public-data-service`, `dashboard-service`, `notification-service`).

### 2.2 Arsitektur Frontend & Pemisahan Komponen

1. **File Komponen Admin Terlalu Besar (Mega-Files / Mixed Responsibilities)**
   - **Lokasi:**
     - `src/components/admin/SchoolEntitiesManagers.tsx` (999 baris, menggabungkan 7 modul: `GuruManager`, `ProgramsManager`, `ExtracurricularsManager`, `AchievementsManager`, `GalleryManager`, `DocumentsManager`, `FaqManager`).
     - `src/components/admin/SystemManagers.tsx` (923 baris, menggabungkan 7 modul: `PpdbManager`, `AspirationsManager`, `UsersManager`, `RolesManager`, `AuditLogsManager`, `SettingsManager`, `MyProfileManager`).
     - `src/components/admin/BeritaManager.tsx` (657–705 baris).
   - **Penyebab:** Beberapa entitas CMS digabungkan ke satu file untuk efisiensi penulisan awal.
   - **Dampak:** Sulit dipelihara, memperbesar beban kognitif saat debugging, dan membuat bundle/import antar modul kurang modular.
   - **Prioritas:** **Tinggi**
   - **Rekomendasi:** Pecah `SchoolEntitiesManagers.tsx` dan `SystemManagers.tsx` menjadi komponen per modul yang terpisah di bawah `src/components/admin/` (dengan re-export kompatibel jika diperlukan agar import halaman tidak rusak).

2. **Halaman Beranda Publik Terlalu Panjang**
   - **Lokasi:** `src/app/(public)/page.tsx` (640 baris).
   - **Penyebab:** Seluruh 18 blok beranda ditulis dalam satu file halaman.
   - **Dampak:** Sulit dibaca dan dipelihara.
   - **Prioritas:** **Sedang**
   - **Rekomendasi:** Ekstrak seksi-seksi beranda menjadi komponen presentasi terpisah di `src/components/content/` (mis. hero, ringkasan profil, berita & pengumuman, agenda & galeri, CTA aspirasi/PPDB) tanpa mengubah desain maupun kelas CSS.

3. **Duplikasi Logika `fetch` & Penanganan Error API pada Client Components**
   - **Lokasi:** Seluruh komponen `src/components/admin/*Manager.tsx` dan `src/components/forms/AspirationForm.tsx`.
   - **Penyebab:** Setiap komponen menulis ulang pola `fetch(...)`, `const json = await res.json()`, pengecekan `!res.ok || !json.ok`, dan fallback pesan error.
   - **Dampak:** Penanganan error HTTP/network tidak seragam dan rawan lupa menangani respons non-JSON atau status 401/403.
   - **Prioritas:** **Sedang**
   - **Rekomendasi:** Buat helper HTTP client terpusat di `src/lib/http/client.ts` (mis. `apiRequest<T>`) dengan tipe response standar `{ ok: true, data } | { ok: false, error, fieldErrors }`.

4. **Pemeriksaan Boundary Client vs Server Component**
   - **Hasil:** Tidak ditemukan satu pun Client Component di `src/components/**` yang mengimpor `prisma`, `@/lib/db`, `@/server`, atau `@/lib/auth/session`.
   - **Status:** **Aman / Patuh**.

### 2.3 Keamanan, Upload, & Integritas API

1. **Urutan Increment `downloadCount` Sebelum Pembacaan File Fisik**
   - **Lokasi:** `src/app/api/documents/[id]/download/route.ts` (baris 34–41).
   - **Penyebab:** `prisma.document.update({ downloadCount: { increment: 1 } })` dipanggil sebelum `fs.readFile(filePath)`.
   - **Dampak:** Jika berkas fisik tidak ditemukan di disk, penghitung unduhan tetap bertambah sebelum melempar error 404.
   - **Prioritas:** **Sedang**
   - **Rekomendasi:** Baca berkas fisik terlebih dahulu melalui service/storage helper, baru catat increment `downloadCount`.

2. **Header `Content-Disposition` Filename Quoting**
   - **Lokasi:** `src/app/api/media/[id]/route.ts` dan `src/app/api/documents/[id]/download/route.ts`.
   - **Penyebab:** `filename="${asset.originalName}"` tidak melakukan sanitasi karakter kutip ganda / newline tambahan dan belum menyertakan `filename*=UTF-8''...`.
   - **Dampak:** Risiko header formatting jika nama file mengandung karakter khusus.
   - **Prioritas:** **Rendah–Sedang**
   - **Rekomendasi:** Gunakan helper pembuat header `Content-Disposition` yang aman.

3. **Standardisasi Error Class di Service Layer**
   - **Lokasi:** `src/lib/http/responses.ts` (`handleApiError`).
   - **Penyebab:** Saat ini `handleApiError` hanya mengenali `ZodError` dan mengembalikan `500` untuk error lain; route handler harus melakukan `return errorResponse(...)` secara manual di banyak cabang.
   - **Dampak:** Service layer kesulitan melempar error domain yang terpetakan otomatis ke HTTP status code (`400`, `401`, `403`, `404`, `409`, `422`, `423`, `429`).
   - **Prioritas:** **Tinggi**
   - **Rekomendasi:** Buat hierarki `AppError` (`ValidationError`, `AuthenticationError`, `AuthorizationError`, `NotFoundError`, `ConflictError`, `RateLimitError`, `LockedAccountError`) di `src/lib/http/errors.ts` dan tangani di `handleApiError`.

### 2.4 Database & Prisma

1. **Audit Skema & Koneksi**
   - `src/lib/db/prisma.ts` sudah menggunakan pola singleton yang benar.
   - `prisma/schema.prisma` memiliki 26 model, 9 enum, index pada kolom query utama (`status`, `publishedAt`, `expiresAt`, `userId`, `tokenHash`, `slug`), serta cascade/setNull yang wajar.
   - Tidak diperlukan perubahan destruktif pada skema maupun migration.

### 2.5 Pengujian (Testing)

1. **Cakupan Pengujian Unit**
   - Unit test sudah menguji security helpers (`crypto`, `sanitize`, `upload`) dan workflow/permissions (`content-status`, `slug`, `canonical-school`).
   - **Gap:** Belum ada unit test untuk `AppError` / `handleApiError`, helper `Content-Disposition`, dan service/repository domain yang baru dipisahkan.

---

## 3. Rencana Tindak Lanjut (Fase 2–9)

1. **Fase 2 (Arsitektur Target):** Menetapkan struktur `src/server/repositories/` dan `src/server/services/` per domain, `src/lib/http/errors.ts`, `src/lib/http/client.ts`, serta pemecahan `src/components/admin/` dan `src/app/(public)/page.tsx`.
2. **Fase 3 (Frontend Separation):** Memecah `SchoolEntitiesManagers.tsx`, `SystemManagers.tsx`, `BeritaManager.tsx`, dan `src/app/(public)/page.tsx`, serta menyatukan konsumsi API melalui `apiRequest`.
3. **Fase 4–6 (Backend, DB, & API Integration):** Membangun repository + service layer untuk seluruh domain (`auth`, `news`, `pages`, `announcements`, `events`, `gallery`, `media`, `documents`, `teachers`, `programs`, `extracurriculars`, `achievements`, `ppdb`, `faqs`, `aspirations`, `users`, `roles`, `settings`, `notifications`, `audit-logs`, `backup`, `dashboard`, `public`), merampingkan seluruh `route.ts` dan Server Component pages agar bebas dari query `prisma` langsung.
4. **Fase 7–9 (Security, Testing, & Dokumentasi):** Verifikasi lint, typecheck, unit test, integration test (dengan PostgreSQL lokal), E2E Playwright, production build, serta menyusun dokumentasi lengkap.
