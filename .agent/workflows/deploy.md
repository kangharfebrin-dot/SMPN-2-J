# Workflow: Deployment Website

Workflow ini adalah checklist. Jangan men-deploy ke production atau mengubah DNS tanpa persetujuan eksplisit dari pemilik layanan.

## 1. Konfirmasi dan persiapan

- Pastikan target environment: development, staging, atau production.
- Pastikan pihak yang menyetujui deployment.
- Pastikan domain, hosting, database, dan akun berada di bawah kendali pihak yang ditunjuk sekolah.
- Periksa perubahan dan status repository.
- Pastikan tidak ada secret, data siswa, fixture sensitif, atau file lokal yang tidak semestinya ikut terunggah.
- Tinjau dependency/security alerts dan perubahan konfigurasi.

## 2. Validasi build

Jalankan perintah yang benar-benar tersedia di `package.json`:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Jika script tidak tersedia, catat dan jangan pura-pura menjalankannya. Semua kegagalan harus diperbaiki atau disetujui secara eksplisit sebelum rilis.

## 3. Database dan backup

- Pastikan environment variables production tersedia di secret manager/panel hosting.
- Pastikan backup database dan media terbaru tersedia.
- Pastikan restore point dan prosedur rollback diketahui.
- Tinjau migration satu per satu.
- Jangan gunakan perintah reset, force reset, drop, atau seed data development pada production.
- Jalankan migration production hanya setelah persetujuan dan backup terverifikasi.

## 4. Staging

- Deploy ke staging terlebih dahulu.
- Jalankan smoke test halaman publik dan admin.
- Uji login, role/permission, workflow publikasi, upload, dan formulir yang aktif.
- Uji tampilan mobile/desktop, SEO dasar, tautan, aksesibilitas, dan performa.
- Pastikan tidak ada konten demo atau placeholder.
- Minta penerimaan dari penanggung jawab sekolah.

## 5. Production

Hanya setelah persetujuan:

- Catat versi/commit yang akan dirilis.
- Pastikan backup dan rollback siap.
- Terapkan deployment dengan prosedur hosting.
- Terapkan migration yang telah disetujui.
- Verifikasi HTTPS, domain, halaman utama, halaman penting, login admin, dan logging.
- Periksa error monitoring setelah rilis.
- Catat waktu rilis, versi, pelaksana, dan hasil pemeriksaan.

## 6. Rollback dan insiden

- Jika halaman utama atau fungsi kritis gagal, hentikan perubahan lanjutan.
- Ikuti prosedur rollback yang sudah diuji.
- Jangan menghapus database atau file secara spontan.
- Jika insiden melibatkan data pribadi, beri tahu penanggung jawab sekolah dan ikuti prosedur respons insiden.
- Catat penyebab, dampak, tindakan pemulihan, dan pencegahan.

## 7. Laporan deployment

Laporkan environment, commit, waktu, migration, backup, smoke test, error yang ditemukan, keputusan rollback (jika ada), dan siapa yang menyetujui deployment.
