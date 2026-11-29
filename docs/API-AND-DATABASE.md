# Dokumentasi Arsitektur API, Database, dan Hak Akses Aktual

Dokumen ini mencatat struktur aktual yang diimplementasikan pada kode aplikasi.

## 1. Skema Database (`prisma/schema.prisma`)

Database menggunakan **PostgreSQL** melalui **Prisma ORM** dengan tabel berikut:

- **Autentikasi & RBAC:** `Role`, `Permission`, `RolePermission`, `User`, `Session`, `PasswordResetToken`, `RateLimitEntry`
- **Konten & Publikasi:** `Page`, `NewsCategory`, `News`, `NewsMedia`, `SlugRedirect`, `Announcement`, `Event`, `Program`, `Extracurricular`, `Achievement`, `GalleryAlbum`, `GalleryItem`, `Document`, `Faq`, `PpdbInfo`, `SiteSetting`
- **Direktori & Media:** `TeacherProfile`, `MediaAsset`
- **Tata Kelola, Interaksi & Telemetri:** `Aspiration`, `ContentRevision`, `Notification`, `AuditLog`, `PageViewMetric`

## 2. Peran dan Izin (Server-Side RBAC)

Seluruh pemeriksaan hak akses ditegakkan pada server melalui `requireAdminPageSession` dan `requireApiSession` (`src/lib/auth/session.ts` & `src/lib/auth/permissions.ts`):

1. **`super_admin`**: Akses penuh seluruh sistem, pengguna, role/permission, audit log, pengaturan web, dan ekspor backup.
2. **`school_admin`**: Mengelola halaman, berita, pengumuman, agenda, guru, program, ekstrakurikuler, prestasi, galeri, media, dokumen, PPDB, FAQ, aspirasi, pengaturan web, serta pengguna non-super-admin.
3. **`editor`**: Memeriksa konten (`submitted` → `in_review` → `revision_required` / `approved`), membaca aspirasi, serta mengunggah media/galeri untuk ditinjau. Tidak dapat menerbitkan langsung.
4. **`contributor`**: Membuat dan mengubah draft berita milik sendiri, mengirim usulan pengumuman/agenda, serta mengunggah media privat (`visibility = private`, `consentVerified = false`). Tidak dapat menyetujui maupun menerbitkan.

## 3. Daftar Endpoint API

### Publik & Sistem
- `GET /api/health` — Cek kesiapan koneksi database.
- `GET /api/media/[id]` — Menyajikan berkas media (`public` bebas akses; `private` wajib sesi terautentikasi dengan izin `media.read`).
- `GET /api/documents/[id]/download` — Mengunduh dokumen publik (`status === "published" && isPublic === true`), menambah `downloadCount`.
- `POST /api/aspirations` — Menerima aspirasi publik dengan validasi Zod, honeypot, persetujuan privasi, dan rate limit berbasis database.
- `GET /api/search?q=...` — Pencarian terpadu konten terbit.

### Autentikasi (`/api/auth/*`)
- `POST /api/auth/login` — Verifikasi `scrypt`, rate limiting, penguncian akun otomatis setelah 5 kali gagal, pembuatan sesi `HttpOnly`.
- `POST /api/auth/logout` — Pencabutan sesi di database dan penghapusan cookie.
- `GET /api/auth/me` — Informasi sesi pengguna aktif dan jumlah notifikasi belum dibaca.
- `POST /api/auth/change-password` — Ganti kata sandi dan pencabutan seluruh sesi lama.
- `POST /api/auth/forgot-password` — Pemrosesan lupa kata sandi (jujur melaporkan status bila SMTP belum dikonfigurasi).
- `POST /api/auth/reset-password` — Konsumsi token satu kali SHA-256 untuk atur ulang kata sandi.

### CMS Admin (`/api/admin/*` — Seluruhnya dilindungi RBAC & Origin check)
- `GET/POST /api/admin/news`, `GET/PATCH/DELETE /api/admin/news/[id]`, `POST .../transition`, `POST .../restore`
- `GET/POST /api/admin/pages`, `GET/PATCH/DELETE /api/admin/pages/[id]`, `POST .../transition`, `POST .../restore`
- `GET/POST /api/admin/announcements`, `PATCH/DELETE /api/admin/announcements/[id]`, `POST .../transition`
- `GET/POST /api/admin/events`, `PATCH/DELETE /api/admin/events/[id]`, `POST .../transition`
- `GET/POST /api/admin/teachers`, `PATCH/DELETE /api/admin/teachers/[id]`
- `GET/POST /api/admin/programs`, `PATCH/DELETE /api/admin/programs/[id]`
- `GET/POST /api/admin/extracurriculars`, `PATCH/DELETE /api/admin/extracurriculars/[id]`
- `GET/POST /api/admin/achievements`, `PATCH/DELETE /api/admin/achievements/[id]`
- `GET/POST /api/admin/gallery`, `PATCH/DELETE /api/admin/gallery/[id]`
- `GET/POST /api/admin/media`, `PATCH/DELETE /api/admin/media/[id]`
- `GET/POST /api/admin/documents`, `PATCH/DELETE /api/admin/documents/[id]`
- `GET/PUT /api/admin/ppdb`
- `GET/POST /api/admin/faqs`, `PATCH/DELETE /api/admin/faqs/[id]`
- `GET /api/admin/aspirations`, `PATCH/DELETE /api/admin/aspirations/[id]`
- `GET/POST /api/admin/users`, `PATCH /api/admin/users/[id]`
- `GET/PUT /api/admin/roles`
- `GET/PUT /api/admin/settings`
- `GET/PATCH /api/admin/notifications`
- `GET /api/admin/audit-logs`
- `GET /api/admin/backup`
