# DESIGN — Arah Visual Website SMP Negeri 2 Juwangi

- Status: Arah desain awal, menunggu pencocokan dengan logo resmi dan persetujuan sekolah.
- Prinsip: modern, segar, ramah, terpercaya, sederhana, dan berorientasi pada konten.

## 1. Arah visual

Hindari tampilan terlalu korporat atau terlalu kekanak-kanakan. Website harus terasa sebagai institusi pendidikan yang modern, aktif, dan bersahabat. Foto asli sekolah menjadi elemen visual utama setelah disetujui.

## 2. Palet warna awal

Palet ini menggantikan navy blue sebagai warna dominan. **Jangan kunci palet sebelum logo resmi diperoleh dan kontras warna diuji.**

| Token | Nama | Hex | Penggunaan |
|---|---|---|---|
| `brand-700` | Deep Teal | `#176B62` | Tombol utama, tautan penting, footer, aksen identitas |
| `brand-500` | Sage Green | `#8DB9A5` | Aksen lembut, ikon, bidang dekoratif; bukan teks kecil di atas putih |
| `surface` | Warm White | `#F8FAF7` | Latar halaman dan section |
| `accent` | Soft Yellow | `#E9BE58` | Sorotan kecil, badge non-kritis, aksen dekoratif |
| `text` | Dark Charcoal | `#25352F` | Teks dan heading utama |
| `white` | White | `#FFFFFF` | Kartu dan permukaan kontras |
| `border` | Soft Border | `#E3EAE5` | Garis batas dan pemisah |

### Aturan penggunaan warna

- Deep Teal + putih digunakan untuk tombol primer dan elemen penting; validasi rasio kontras sebelum final.
- Dark Charcoal digunakan untuk teks utama di atas Warm White/White.
- Sage Green digunakan sebagai aksen/permukaan, bukan teks kecil berkontras rendah.
- Soft Yellow tidak digunakan sebagai warna teks kecil di atas putih.
- Jangan menggunakan semua warna dengan intensitas yang sama. Batasi warna aksen agar halaman tidak ramai.
- Status sukses, peringatan, dan error harus memiliki warna semantik yang berbeda dan tidak hanya dibedakan dengan warna.
- Gunakan warna logo resmi bila tersedia; sesuaikan token turunan agar identitas tetap konsisten.

## 3. Tipografi

Arah awal:
- Heading: Plus Jakarta Sans, bobot 600–700.
- Body/UI: Inter, bobot 400–600.
- Fallback: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.

Batasi jumlah keluarga font. Gunakan ukuran teks responsif dan line-height yang nyaman. Jika font eksternal memperlambat website atau tidak cocok dengan kebijakan hosting, gunakan font sistem atau file font yang lisensinya jelas.

## 4. Layout dan gaya

- Mobile-first; desain untuk layar kecil terlebih dahulu.
- Kontainer konten memiliki lebar maksimum yang konsisten.
- Ruang kosong cukup; hindari menumpuk terlalu banyak kartu.
- Sudut kartu/bidang membulat secara moderat, bukan berlebihan.
- Bayangan halus dan seperlunya.
- Animasi singkat dan tidak menghalangi interaksi; hormati `prefers-reduced-motion`.
- Jangan gunakan carousel otomatis untuk informasi penting.
- Hero sebaiknya memakai foto sekolah asli, bukan foto stok yang seolah-olah menggambarkan sekolah.
- Hindari teks panjang di atas foto tanpa overlay yang menjaga keterbacaan.

## 5. Komponen utama

- `SiteHeader`: identitas, navigasi, menu mobile, keadaan sticky bila diperlukan.
- `SiteFooter`: alamat, kontak, tautan penting, kebijakan.
- `HeroSection`: judul, ringkasan, CTA, foto yang disetujui.
- `SectionHeading`: judul dan deskripsi bagian.
- `NewsCard`: gambar, kategori, tanggal, judul, ringkasan.
- `AnnouncementList`: pengumuman aktif dengan tanggal berlaku.
- `EventItem`: agenda dan status waktu.
- `AchievementCard`: pencapaian yang telah diverifikasi.
- `GalleryAlbumCard`: album, tanggal, jumlah foto.
- `TeacherProfileCard`: hanya data yang disetujui untuk publikasi.
- `Breadcrumbs`: navigasi hierarki.
- `Button`, `Input`, `Select`, `Textarea`, `Badge`, `Pagination`, `EmptyState`, `ErrorState`.

Komponen harus mendukung keyboard, fokus yang terlihat, label, loading, empty, error, dan disabled state.

## 6. Navigasi

Menu awal:
- Beranda
- Profil
- Guru
- Program
- Berita
- Galeri
- PPDB
- Kontak

Menu dapat berubah setelah validasi kebutuhan sekolah. Jangan menampilkan tautan yang belum memiliki halaman siap.

## 7. Pedoman foto dan media

- Utamakan aset milik sekolah yang telah disetujui.
- Jangan mengambil foto siswa dari media sosial atau sumber lain tanpa izin yang sesuai.
- Sediakan alt text yang menjelaskan fungsi/informasi gambar, bukan menebak identitas anak.
- Kompresi dan ukuran responsif wajib.
- Gunakan placeholder netral bila aset belum tersedia; jangan gunakan gambar stok yang menyesatkan.

## 8. Responsivitas dan aksesibilitas

- Navigasi mobile dapat digunakan dengan keyboard dan screen reader.
- Fokus keyboard terlihat jelas.
- Kontras teks memenuhi WCAG 2.2 AA sebagai sasaran.
- Form punya label dan pesan error yang jelas.
- Semua fungsi penting tidak hanya bergantung pada hover.
- Tombol dan target sentuh cukup besar.
- Heading mengikuti urutan semantik.
- Uji zoom dan reflow.

## 9. Target kualitas visual

Website harus terasa rapi dan konsisten, bukan sekadar penuh animasi. Kualitas diukur dari keterbacaan, kejelasan hierarki, kemudahan menemukan informasi, aksesibilitas, dan performa.
