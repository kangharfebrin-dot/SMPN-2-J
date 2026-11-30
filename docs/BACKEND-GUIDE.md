# Panduan Backend — Arsitektur Modular Monolith

## 1. Alur Request Backend

Seluruh API Route Handler (`src/app/api/**`) mengikuti alur berlapis:

```text
API Route Handler (Controller)
  ├── Origin & Auth Guard (`guardAdminRead` / `guardAdminMutation` / `verifyRequestOrigin`)
  ├── Zod Request Validation (`src/lib/validation/schemas.ts`)
  └── Service Layer (`src/server/services/*`)
        ├── Aturan bisnis, RBAC per-entitas, sanitasi HTML, transaksi, audit log, notifikasi
        └── Repository Layer (`src/server/repositories/*`)
              └── Prisma ORM (`src/lib/db/prisma.ts`) → PostgreSQL
```

## 2. Daftar Repository (`src/server/repositories/`)

- `auth.repository.ts` — Query user, login failure/success, password reset token, unread notifications.
- `news.repository.ts` — CRUD berita, kategori, media pendukung, `SlugRedirect`, revisi.
- `pages.repository.ts` — CRUD halaman statis dan revisi.
- `announcements.repository.ts` — CRUD pengumuman.
- `events.repository.ts` — CRUD agenda sekolah.
- `media.repository.ts` — Metadata media dan soft-delete.
- `documents.repository.ts` — Dokumen unduhan dan relasi media.
- `gallery.repository.ts` — Album galeri dan item foto transaksional.
- `school-entities.repository.ts` — Guru, Program, Ekstrakurikuler, Prestasi, dan FAQ.
- `users.repository.ts` — Manajemen pengguna, role, permission, dan token reset.
- `system.repository.ts` — Aspirasi, PPDB, notifikasi, audit log, ekspor backup, dan metrik dashboard.
- `public.repository.ts` — Health check, pembuatan aspirasi publik, pembacaan media/dokumen, sitemap, dan `viewCount`.

## 3. Penanganan Error Terpusat (`src/lib/http/errors.ts` & `responses.ts`)

Service melempar subclass `AppError` yang otomatis dipetakan oleh `handleApiError`:

- `ValidationError` → `400`
- `AuthenticationError` → `401`
- `AuthorizationError` → `403`
- `NotFoundError` → `404`
- `ConflictError` → `409`
- `UnprocessableError` → `422`
- `LockedAccountError` → `423`
- `RateLimitError` → `429`
- `ZodError` → `400` (disertai `fieldErrors`)
- Prisma `P2002` → `409`, `P2025` → `404`
- Error tak terduga → `500` tanpa membocorkan stack trace ke klien.
