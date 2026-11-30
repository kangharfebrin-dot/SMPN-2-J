# Panduan Database — PostgreSQL & Prisma ORM

## 1. Konfigurasi Koneksi

- **Schema:** `prisma/schema.prisma` (26 model, 9 enum).
- **Singleton Client:** `src/lib/db/prisma.ts`.
- **Migration:** `prisma/migrations/20261129015709_init/migration.sql`.
- **Seed Non-Fiktif:** `prisma/seed.ts` (mengisi 4 Role, 48 Permission, 5 Kategori Berita, `SiteSetting` kanonis, baseline `PpdbInfo`, dan kerangka `Page`).

## 2. Pengembangan Lokal dengan PGlite

Untuk menjalankan PostgreSQL lokal tanpa instalasi server terpisah:

```powershell
npm run db:local-pg
```

Pada `DATABASE_URL` lokal dengan `pglite-socket`, sertakan parameter `pgbouncer=true&connection_limit=5` agar Prisma menonaktifkan *prepared statement* yang dapat berbenturan saat `Promise.all`:

```text
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54329/smpn2juwangi?sslmode=disable&pgbouncer=true&connection_limit=5"
```

## 3. Aturan Integritas Database

- Jangan menjalankan `prisma migrate reset` atau `prisma db push` pada database production.
- Seluruh operasi multi-tabel (pembuatan berita + media pendukung, pembaruan slug + `SlugRedirect`, konsumsi token reset password, pembaruan izin role, pembuatan album galeri) dibungkus dalam `prisma.$transaction`.
- Data pribadi siswa dan orang tua tidak disimpan pada skema publik.
