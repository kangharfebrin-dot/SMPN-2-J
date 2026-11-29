# Coding Style Rules

## Prinsip umum

- Ikuti pola repository yang sudah ada. Jangan membuat pola kedua untuk masalah yang sama.
- Gunakan TypeScript dengan strict mode. Hindari `any`; bila terpaksa, beri alasan dan batasi cakupannya.
- Gunakan nama komponen, fungsi, variabel, dan file yang jelas serta konsisten.
- Pisahkan UI, validasi, aturan bisnis, akses database, dan integrasi eksternal.
- Buat komponen kecil yang dapat digunakan ulang bila perilakunya memang sama; hindari abstraksi berlebihan.
- Gunakan server-side code untuk operasi yang memerlukan secret, database, autentikasi, atau otorisasi.
- Jangan menaruh akses database atau secret di client component.
- Hindari duplikasi data sekolah; rujuk `docs/CONTENT.md` sebagai sumber awal.

## React/Next.js

- Ikuti konvensi App Router dan server/client component yang sesuai.
- Jadikan Server Components sebagai pilihan awal; gunakan Client Components hanya bila interaksi browser memang diperlukan.
- Jangan menambahkan `'use client'` ke seluruh halaman tanpa alasan.
- Gunakan loading, error, empty, dan not-found state secara eksplisit.
- Hindari fetch berulang yang tidak perlu dan tangani error secara jelas.
- Jangan mengandalkan validasi frontend sebagai satu-satunya perlindungan.

## Data dan API

- Validasi semua input eksternal di server.
- Terapkan otorisasi per resource dan per aksi.
- Gunakan transaksi untuk perubahan data yang harus atomik.
- Gunakan pagination untuk daftar konten.
- Jangan mengembalikan field internal/sensitif pada response publik.
- Jangan menyimpan HTML mentah yang tidak disanitasi.

## Error handling dan logging

- Berikan pesan error yang berguna tanpa membocorkan stack trace atau detail infrastruktur kepada pengunjung.
- Log konteks teknis minimum yang dibutuhkan untuk diagnosis.
- Redaksi token, cookie, kredensial, data pribadi, dan isi pesan sensitif.

## Testing dan perubahan

- Tambahkan tes untuk aturan bisnis dan perilaku yang berubah.
- Jangan menghapus atau melemahkan tes hanya untuk meloloskan build.
- Jangan mengubah dependensi mayor tanpa menilai kompatibilitas dan risiko.
- Jalankan formatter/linter/typecheck/test/build yang tersedia.
- Perbarui dokumentasi bila perintah, konfigurasi, atau perilaku berubah.
