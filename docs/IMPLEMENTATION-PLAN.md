# IMPLEMENTATION PLAN — Tahapan Pengerjaan

Paket ini dimaksudkan untuk mengarahkan implementasi bertahap. Jangan mengerjakan seluruh sistem dalam satu perubahan besar.

## Fase 0 — Discovery dan validasi sekolah

**Hasil:** kebutuhan dan data yang disetujui.

- Tetapkan pemilik produk dan penanggung jawab website.
- Konfirmasi identitas, kontak, logo, visi-misi, sejarah, profil kepala sekolah.
- Tentukan konten guru/staf yang boleh dipublikasikan.
- Tentukan izin dokumentasi foto/video siswa.
- Konfirmasi kebutuhan PPDB dan tautan resmi.
- Pilih domain, hosting, dan pemilik akun.
- Setujui warna dan desain setelah logo diperoleh.
- Tetapkan role dan alur persetujuan.

**Gerbang:** jangan memasukkan konten yang belum disetujui ke production.

## Fase 1 — Fondasi aplikasi dan website publik

- Setup Next.js/TypeScript dan toolchain.
- Setup lint, typecheck, test, dan CI.
- Implementasi design tokens, header, footer, navigasi mobile.
- Implementasi Beranda, Profil, Guru, Program, Berita, Galeri, PPDB, Kontak.
- Hubungkan konten yang sudah diverifikasi.
- SEO dasar, metadata, sitemap, robots, dan halaman 404.
- Uji responsivitas, aksesibilitas, performa, dan tautan.

**Gerbang:** semua halaman prioritas berfungsi dan tidak ada placeholder publik.

## Fase 2 — CMS dan workflow publikasi

- Autentikasi admin.
- Role dan permission server-side.
- CRUD halaman, berita, pengumuman, agenda.
- Alur draft/review/revision/approved/published.
- Media library dan validasi file upload.
- Audit log dan riwayat perubahan.
- Pengaturan SEO dan navigasi.
- Backup dan prosedur restore.

**Gerbang:** uji akses setiap role dan pastikan pengguna tidak dapat melakukan tindakan di luar izinnya.

## Fase 3 — Layanan tambahan

Prioritaskan berdasarkan kebutuhan nyata:
- Pusat dokumen/unduhan.
- FAQ.
- Kalender kegiatan.
- Form aspirasi dengan penanggung jawab dan kebijakan retensi.
- Pencarian konten.

PPDB tetap mengikuti alur resmi yang ditetapkan pihak berwenang.

## Fase 4 — Penguatan operasional

- Monitoring dan alert.
- Google Search Console/analitik yang memperhatikan privasi.
- Optimasi Core Web Vitals.
- Audit keamanan.
- Pengujian aksesibilitas.
- Uji pemulihan backup.
- Dokumentasi operasional dan pelatihan admin.

## Definition of Done untuk setiap tugas

- Kebutuhan sesuai PRD.
- Konten tidak dikarang dan aset telah disetujui.
- UI responsif dan dapat diakses.
- Validasi dan otorisasi ada di server untuk aksi sensitif.
- Tes relevan ditambahkan/diperbarui.
- Lint/typecheck/test/build diperiksa sesuai yang tersedia.
- Tidak ada secret atau data pribadi di repository.
- Dokumentasi diperbarui.
- Hasil dan keterbatasan dilaporkan.
