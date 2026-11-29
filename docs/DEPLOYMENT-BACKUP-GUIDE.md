# Panduan Deployment, Environment, Backup, dan Pemulihan

Dokumen ini menjelaskan prosedur teknis untuk menyiapkan lingkungan staging/production, mengelola environment variables, serta menjalankan backup dan uji pemulihan untuk Website Resmi SMP Negeri 2 Juwangi.

> **Penting:** Jangan menjalankan deployment production, mengubah DNS, atau menjalankan `prisma migrate reset` / seed development di database production tanpa persetujuan resmi pihak sekolah.

## 1. Persyaratan Infrastruktur Production

- **Runtime:** Node.js >= 20.9 (teruji pada Node.js v22 LTS).
- **Database:** PostgreSQL 15+ terkelola atau pada server terpisah dengan koneksi TLS/SSL dan backup otomatis.
- **Penyimpanan Media (`UPLOAD_DIR`):** Volume persisten di luar folder `public/` aplikasi agar file privat tidak dapat diakses langsung oleh web server statis.
- **HTTPS / Reverse Proxy:** Nginx, Caddy, atau managed platform dengan sertifikat SSL/TLS aktif dan header `X-Forwarded-Proto: https` / `Host` diteruskan ke Node.js.
- **Domain & DNS:** Dikelola oleh akun resmi SMP Negeri 2 Juwangi atau pengelola yang ditunjuk secara tertulis.

## 2. Environment Variables (`.env`)

Salin `.env.example` menjadi `.env` (atau simpan di secret manager hosting).

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NODE_ENV` | Ya | Set `production` di production |
| `NEXT_PUBLIC_SITE_URL` | Ya | URL kanonis lengkap dengan `https://` (mis. `https://smpn2juwangi.sch.id`) |
| `NEXT_PUBLIC_APP_ENV` | Ya | `development`, `staging`, atau `production` |
| `DATABASE_URL` | Ya | Connection string PostgreSQL tujuan |
| `UPLOAD_DIR` | Ya | Lokasi folder upload persisten di luar `public/` |
| `MAX_UPLOAD_IMAGE_BYTES` | Opsional | Default `5242880` (5 MB) |
| `MAX_UPLOAD_DOC_BYTES` | Opsional | Default `10485760` (10 MB) |
| `BACKUP_DIR` | Opsional | Lokasi penyimpanan snapshot backup lokal |
| `SESSION_TTL_HOURS` | Opsional | Masa berlaku sesi admin (default `12` jam) |
| `AUTH_SECRET` | Ya | Minimal 32 karakter acak kuat (jangan gunakan nilai default dev) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Opsional | Diisi hanya jika layanan email resmi sekolah tersedia |

## 3. Langkah Persiapan & Rilis

```bash
# 1. Instal dependensi
npm ci

# 2. Validasi kualitas kode dan build produksi
npm run lint
npm run typecheck
npm test
npm run build

# 3. Terapkan migrasi database yang sudah ditinjau
npm run db:migrate:deploy

# 4. Seed baseline sistem (role, permission, kategori berita, halaman awal non-fiktif)
npm run db:seed

# 5. Buat akun Super Admin pertama (gunakan env sekali pakai, lalu hapus dari shell)
BOOTSTRAP_ADMIN_NAME="Nama Pengelola" \
BOOTSTRAP_ADMIN_EMAIL="admin@domain-resmi" \
BOOTSTRAP_ADMIN_PASSWORD="KataSandiKuat#Minimal12Karakter" \
npm run bootstrap:admin

# 6. Jalankan server produksi
npm run start
```

## 4. Kebijakan Backup dan Pemulihan

### Apa yang Dibackup

1. **Database PostgreSQL** (`pg_dump` di production, atau `npm run backup:export` untuk snapshot JSON terverifikasi checksum).
2. **Direktori Media (`UPLOAD_DIR`)** tempat seluruh foto dan dokumen tersimpan.
3. **Konfigurasi Environment** (disimpan aman di secret manager / vault terenkripsi terpisah dari repositori Git).

### Jadwal dan Retensi yang Disarankan

- Backup harian otomatis pada dini hari (`02:00 WIB`).
- Retensi lokal 7 hari terakhir (`scripts/backup.ts` secara otomatis mempertahankan 7 direktori backup terbaru) serta salinan mingguan terenkripsi di penyimpanan terpisah (*off-site*).
- Target pemulihan awal yang disarankan untuk divalidasi dengan sekolah: **RPO <= 24 jam**, **RTO <= 4 jam**.

### Uji Pemulihan (Wajib Berkala)

Prosedur backup tidak dianggap siap sebelum uji restore berhasil di lingkungan non-produksi:

```bash
# Membuat paket backup database snapshot (SHA-256) + folder upload
npm run backup:export

# Memverifikasi checksum manifest dan menguji pemulihan ke database PostgreSQL/PGlite terisolasi
npm run backup:verify
```

Untuk PostgreSQL production dengan `pg_dump` / `pg_restore`:
1. Buat dump terkompresi: `pg_dump -Fc "$DATABASE_URL" -f backup.dump`.
2. Uji pemulihan ke database staging/uji terpisah: `pg_restore --clean --if-exists -d "$TEST_DATABASE_URL" backup.dump`.
3. Sinkronkan ulang direktori `UPLOAD_DIR` dan lakukan smoke test halaman publik & login admin.

### Batasan Saat Ini

- Layanan pengiriman email (`SMTP`) bersifat opsional dan belum terkonfigurasi hingga kredensial email resmi sekolah tersedia; pemulihan kata sandi tanpa SMTP menggunakan token satu kali yang diterbitkan oleh Super Admin.
- Backup lokal (`scripts/backup.ts`) menyimpan file pada disk lokal dan perlu disinkronkan ke penyimpanan jarak jauh (*object storage* / server terpisah) saat deployment server dilakukan.
