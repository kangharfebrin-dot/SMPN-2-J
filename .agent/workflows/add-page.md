# Workflow: Menambahkan Halaman Website

Gunakan workflow ini setiap kali menambahkan halaman publik atau halaman CMS baru.

## 1. Pahami kebutuhan

- Baca `AGENTS.md`, `docs/PRD.md`, `docs/CONTENT.md`, `docs/DESIGN.md`, dan aturan yang relevan.
- Tentukan pengguna, tujuan halaman, informasi yang dibutuhkan, dan tindakan utama.
- Pastikan halaman termasuk ruang lingkup PRD. Bila tidak, jelaskan kebutuhan dan minta persetujuan sebelum implementasi.

## 2. Validasi konten

- Identifikasi setiap fakta sekolah yang akan ditampilkan.
- Cocokkan dengan `docs/CONTENT.md` atau sumber resmi yang diberikan sekolah.
- Jika data belum tersedia, sembunyikan bagian tersebut atau gunakan placeholder hanya di CMS/development.
- Pastikan foto, logo, kutipan, dan dokumen memiliki izin penggunaan.

## 3. Rancang pengalaman

- Tentukan URL/slug yang konsisten.
- Tentukan title, description, heading, breadcrumb, dan CTA.
- Ikuti design tokens dan komponen bersama.
- Rancang mobile-first dan semua state: loading, empty, error, success, disabled.
- Periksa akses keyboard, focus, label, kontras, dan alt text.

## 4. Implementasi

- Gunakan pola folder dan komponen yang sudah ada.
- Gunakan Server Component secara default bila sesuai.
- Pisahkan akses data dan aturan bisnis dari UI.
- Validasi input di server.
- Untuk halaman admin, periksa autentikasi dan otorisasi setiap aksi di server.
- Jangan menaruh secret atau data pribadi dalam client bundle.

## 5. SEO dan performa

- Tambahkan metadata unik.
- Pastikan canonical/slug dan breadcrumb konsisten bila diperlukan.
- Optimalkan gambar dan gunakan ukuran responsif.
- Jangan menambah library besar tanpa kebutuhan.

## 6. Pengujian

- Uji tampilan ponsel dan desktop.
- Uji navigasi, tautan, state kosong/error, dan formulir.
- Tambahkan unit/integration/E2E test sesuai perilaku.
- Jalankan lint, typecheck, test, dan build yang tersedia.
- Periksa tidak ada placeholder/demo yang dapat muncul di production.

## 7. Pelaporan

Laporkan:
- Halaman dan file yang dibuat/diubah.
- Sumber konten yang digunakan.
- Tes yang dijalankan dan hasilnya.
- Kekurangan data/aset yang masih menunggu sekolah.
- Risiko atau keputusan yang perlu persetujuan.
