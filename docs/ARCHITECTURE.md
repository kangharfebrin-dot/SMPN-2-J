# ARCHITECTURE — Arsitektur Teknis Awal

- Status: Rekomendasi awal, perlu disesuaikan dengan hosting, biaya, dan kemampuan pengelola.
- Prinsip: sederhana, aman, mudah dipelihara, dan dapat berkembang.

## 1. Rekomendasi tech stack

| Lapisan | Rekomendasi awal | Catatan |
|---|---|---|
| Framework web | Next.js (App Router) | Verifikasi versi stabil dan persyaratan Node saat mulai implementasi |
| Bahasa | TypeScript | Aktifkan strict mode |
| UI | Tailwind CSS | Gunakan design tokens dari `docs/DESIGN.md` |
| Database | PostgreSQL | Gunakan database terpisah untuk development, staging, production |
| ORM | Prisma | Migration harus ditinjau sebelum production |
| Validasi | Zod atau validator terpelihara | Validasi di sisi server |
| Autentikasi | Library/session solution yang aktif dipelihara | Pilih setelah threat model dan kebutuhan role ditetapkan |
| Media | Object storage atau storage yang dibackup | Jangan menyimpan file upload besar sebagai blob database tanpa alasan |
| Hosting | Node-compatible VPS/managed platform | Pastikan dukungan runtime, SSL, backup, dan akses log |
| Monitoring | Uptime + error monitoring | Jangan memasukkan data sensitif ke telemetry |

Stack ini merupakan baseline, bukan perintah untuk menambahkan semua layanan sekaligus. Hindari microservices pada fase awal. Mulai dari satu aplikasi terstruktur (modular monolith) kecuali ada alasan terukur untuk memisahkannya.

## 2. Gambaran arsitektur

```text
Pengunjung
   |
   v
Public Website (Next.js)
   |
   +------> Halaman profil, berita, program, galeri, PPDB, kontak
   |
   v
Server Components / Route Handlers / Server Actions
   |
   +------> Service layer (validasi, aturan bisnis, otorisasi)
   |             |
   |             +------> PostgreSQL (konten, akun, workflow, audit)
   |             +------> Media Storage (gambar/dokumen)
   |             +------> Notification provider (opsional)
   |
   +------> Admin Dashboard (role-based access)
   |
   +------> Logging, monitoring, backup
```

Semua operasi tulis dan keputusan otorisasi dilakukan di server. Menyembunyikan tombol di frontend bukan kontrol akses.

## 3. Struktur folder aplikasi yang disarankan

Struktur ini adalah target ketika aplikasi mulai dibuat; paket ZIP saat ini belum membuat folder aplikasi tersebut.

```text
src/
  app/
    (public)/
      page.tsx
      profil/
      guru/
      program/
      berita/
      galeri/
      ppdb/
      kontak/
    admin/
      login/
      dashboard/
      berita/
      pengumuman/
      agenda/
      galeri/
      halaman/
      pengguna/
    api/                 # route handlers bila memang diperlukan
  components/
    layout/
    navigation/
    content/
    forms/
    ui/
  features/
    content/
    news/
    gallery/
    users/
    announcements/
  lib/
    auth/
    db/
    env/
    validation/
    seo/
  server/
    services/
    repositories/
  styles/
  types/
prisma/
  schema.prisma
  migrations/
public/
  images/
  icons/
docs/
```

Jangan membuat semua folder kosong sekaligus. Tambahkan struktur saat fitur terkait mulai dikerjakan.

## 4. Domain data konseptual

Model inti yang mungkin dibutuhkan:

- `User`, `Role`, `Permission` atau pendekatan role/permission setara.
- `Page`, `Post`, `Category`, `Tag`.
- `Announcement`, `Event`.
- `MediaAsset`, `GalleryAlbum`, `GalleryItem`.
- `TeacherProfile`.
- `Program`, `Extracurricular`, `Achievement`.
- `Document`.
- `ContentRevision` atau riwayat revisi.
- `AuditLog`.

Jangan membuat tabel untuk semua domain sebelum kebutuhan dan relasinya disetujui. Data pribadi siswa bukan domain awal proyek ini.

## 5. Aturan data dan konten

- `docs/CONTENT.md` adalah sumber data awal sekolah.
- Konten editorial disimpan di database melalui CMS setelah implementasi.
- Data identitas resmi yang diperlukan aplikasi dipindahkan ke konfigurasi terstruktur dengan satu sumber kanonis.
- Hindari duplikasi nilai yang sama pada banyak file.
- Gunakan status publikasi dan waktu publikasi.
- Simpan tanggal/waktu secara konsisten; konversi untuk tampilan menggunakan zona `Asia/Jakarta`.
- Catat sumber/penyetuju untuk data sekolah yang penting.

## 6. Keamanan dasar

- Jangan commit `.env` atau secret.
- Sediakan `.env.example` tanpa nilai rahasia.
- Validasi environment saat aplikasi start.
- Gunakan hash password yang kuat melalui library tepercaya; jangan membuat algoritma sendiri.
- Gunakan session cookie `HttpOnly`, `Secure` di production, dan `SameSite` yang tepat.
- Terapkan CSRF protection sesuai pola autentikasi.
- Terapkan rate limiting pada login, formulir, dan endpoint sensitif.
- Terapkan otorisasi di server pada setiap operasi CMS.
- Batasi jenis, ukuran, dan jumlah file upload; verifikasi konten file, bukan hanya ekstensi.
- Simpan file di lokasi yang tidak memungkinkan eksekusi kode.
- Sanitasi konten rich text sebelum dirender.
- Gunakan parameterized query/ORM.
- Pasang security headers yang sesuai.
- Jangan log password, token, session ID, data siswa, atau isi formulir sensitif.

## 7. Hosting dan deployment

Persyaratan minimum yang perlu dipastikan:

- Runtime Node.js yang didukung versi framework.
- HTTPS/SSL.
- Database PostgreSQL yang dibackup.
- Penyimpanan media dan batas kapasitas.
- Environment variables di secret manager/panel hosting.
- Mekanisme deploy dan rollback.
- Log aplikasi dan monitoring.
- Domain dan DNS dikelola oleh akun resmi sekolah atau pihak yang ditunjuk.

Pilih hosting setelah membandingkan biaya, dukungan Node, backup, akses database, storage, bandwidth, dukungan teknis, dan kemudahan pemindahan. Jangan mengasumsikan shared hosting PHP dapat menjalankan aplikasi Next.js.

## 8. Perintah pengembangan

Contoh perintah setelah aplikasi dibuat dengan npm. Sesuaikan scripts di `package.json` dengan konfigurasi nyata.

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run start
```

Jika script seperti `typecheck` atau `test` belum tersedia, jangan mengklaim perintah tersebut berhasil. Tambahkan script dan konfigurasi pengujiannya saat fase setup.

Perintah database (misalnya generate, migrate, seed) harus mengikuti workflow migrasi proyek. Jangan menjalankan reset atau seed pada database production.

## 9. Lingkungan

Pisahkan minimal:

- `development`: data dummy yang tidak berisi data pribadi nyata.
- `staging`: konfigurasi mirip production untuk uji penerimaan.
- `production`: data resmi, akses dibatasi, backup aktif.

Gunakan database dan kredensial berbeda untuk setiap lingkungan. Jangan menyalin data pribadi production ke development.

## 10. Backup dan pemulihan

- Backup database otomatis dengan retensi yang disepakati.
- Backup media dan konfigurasi penting.
- Salinan backup disimpan terpisah dari server utama.
- Enkripsi backup yang berisi data terbatas.
- Catat RPO/RTO bersama pemilik layanan.
- Lakukan uji restore berkala dan dokumentasikan hasilnya.
- Backup yang belum pernah diuji restore belum dapat dianggap siap dipulihkan.

## 11. Kualitas dan observabilitas

- Unit test untuk logika bisnis.
- Integration test untuk database dan alur CMS.
- E2E test untuk navigasi publik serta alur login/publikasi sesuai role.
- Lint dan typecheck pada CI.
- Build pada CI.
- Monitoring uptime dan error.
- Pemeriksaan link rusak dan metadata.
- Pengujian aksesibilitas dan performa pada halaman utama.
