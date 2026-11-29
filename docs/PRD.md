# PRD — Website Resmi SMP Negeri 2 Juwangi

- Status: Draft untuk validasi pihak sekolah
- Versi: 0.1
- Tanggal: 29 November 2026
- Pemilik produk: Pihak SMP Negeri 2 Juwangi (nama penanggung jawab belum dikonfirmasi)

## 1. Ringkasan produk

Website resmi SMP Negeri 2 Juwangi merupakan pusat informasi publik dan dokumentasi sekolah. Website membantu masyarakat mengenal sekolah, membantu orang tua dan calon siswa memperoleh informasi, serta membantu petugas sekolah menerbitkan dan memelihara konten secara teratur.

Produk awal berfokus pada **website publik + CMS internal**. Produk ini bukan sistem informasi akademik, bukan aplikasi absensi, dan bukan pengganti sistem PPDB resmi pemerintah/daerah.

## 2. Masalah yang ingin diselesaikan

- Informasi sekolah perlu disajikan dalam satu kanal resmi yang mudah ditemukan.
- Berita, pengumuman, agenda, prestasi, dan dokumentasi perlu dikelola secara konsisten.
- Perubahan konten tidak seharusnya selalu membutuhkan developer.
- Publikasi perlu melalui pemeriksaan agar informasi salah atau dokumentasi yang tidak layak tidak muncul.
- Website perlu tetap cepat, aman, mudah digunakan, dan terawat dalam jangka panjang.

## 3. Tujuan dan hasil yang diharapkan

### Tujuan

1. Menyediakan profil sekolah dan informasi resmi dalam satu tempat.
2. Memudahkan orang tua, calon siswa, siswa, alumni, dan masyarakat menemukan informasi.
3. Memudahkan petugas sekolah mengelola konten melalui CMS.
4. Menyediakan alur pemeriksaan dan persetujuan sebelum konten terbit.
5. Melindungi data pribadi dan dokumentasi warga sekolah.
6. Menyediakan fondasi yang dapat dikembangkan tanpa harus membangun ulang website.

### Indikator keberhasilan awal

- Semua halaman prioritas tersedia dan berfungsi pada layar ponsel dan desktop.
- Konten publik yang belum terverifikasi tidak ditampilkan.
- Petugas yang diberi wewenang dapat membuat, mengedit, meninjau, menerbitkan, dan mengarsipkan konten.
- Tidak ada data pribadi siswa/orang tua yang terekspos pada halaman publik.
- Tidak ada tautan rusak yang diketahui pada halaman utama saat rilis.
- Backup dapat dipulihkan melalui uji pemulihan yang terdokumentasi.
- Kinerja, aksesibilitas, dan keamanan diuji sebelum rilis.

Target angka performa dan ketersediaan ditetapkan setelah baseline hosting dan pengukuran awal tersedia. Jangan mengklaim target tercapai tanpa hasil pengukuran.

## 4. Pengguna dan kebutuhan

| Pengguna | Kebutuhan utama |
|---|---|
| Orang tua/wali | Menemukan informasi sekolah, pengumuman, agenda, dan kontak resmi |
| Calon siswa | Mengenal profil, program, kegiatan, dan informasi penerimaan |
| Siswa | Melihat informasi kegiatan dan pengumuman publik |
| Alumni | Melihat berita dan dokumentasi sekolah; kontribusi alumni bersifat sukarela |
| Masyarakat | Menemukan identitas, lokasi, kontak, dan aktivitas resmi sekolah |
| Guru/kontributor | Mengirim berita dan dokumentasi untuk ditinjau |
| Editor | Memeriksa akurasi, kelayakan konten, foto, dan bahasa |
| Admin sekolah | Mengelola informasi dan publikasi harian |
| Super Admin | Mengelola akun, akses, konfigurasi, keamanan, dan pemeliharaan teknis |

## 5. Struktur halaman publik

### 5.1 Beranda

Konten yang direncanakan:
- Identitas dan pesan utama sekolah.
- Foto hero resmi yang telah disetujui.
- Tautan cepat ke Profil, Berita, PPDB, dan Kontak.
- Sambutan kepala sekolah hanya jika teks, nama, jabatan, dan foto telah disetujui.
- Ringkasan profil sekolah.
- Berita terbaru.
- Pengumuman aktif.
- Agenda mendatang.
- Program/kegiatan yang telah diverifikasi.
- Prestasi yang telah diverifikasi dan disetujui.
- Galeri terpilih.
- Footer berisi alamat dan kontak resmi.

Jangan tampilkan statistik jumlah siswa/guru/rombongan belajar jika data belum diberikan dan diverifikasi sekolah.

### 5.2 Profil

- Identitas sekolah.
- Sejarah.
- Visi dan misi.
- Tujuan sekolah.
- Struktur organisasi.
- Sarana dan prasarana/fasilitas.

Bagian yang datanya belum tersedia disembunyikan atau ditandai sebagai belum siap di CMS, bukan diisi dengan teks generik seolah-olah fakta.

### 5.3 Guru dan tenaga kependidikan

- Direktori nama dan jabatan sesuai data yang disetujui sekolah.
- Foto hanya jika ada izin penggunaan.
- Tidak menampilkan nomor identitas, alamat pribadi, nomor telepon pribadi, atau data sensitif lainnya.
- Perlu proses koreksi dan pembaruan ketika ada mutasi/perubahan jabatan.

### 5.4 Program

- Program akademik.
- Kurikulum/informasi pembelajaran yang berlaku di sekolah.
- Program kesiswaan.
- Ekstrakurikuler.
- Kegiatan sekolah.

Nama program, status aktif, jadwal, pembina, dan deskripsi harus diverifikasi oleh sekolah.

### 5.5 Berita

- Daftar berita dengan kategori, tanggal, gambar, ringkasan, dan detail.
- Pencarian dan pagination.
- Alur draft, pemeriksaan, revisi, persetujuan, penjadwalan, publikasi, dan pengarsipan.
- Setiap berita memiliki penulis/editor internal dan jejak waktu perubahan.

### 5.6 Galeri

- Album berdasarkan kegiatan/kategori.
- Caption dan tanggal kegiatan.
- Gambar yang telah disetujui untuk dipublikasikan.
- Optimasi ukuran gambar dan teks alternatif.
- Mekanisme penurunan/penghapusan foto bila sekolah menerima permintaan yang sah.

### 5.7 PPDB

Ruang lingkup awal hanya pusat informasi:
- Periode dan ketentuan penerimaan yang telah dikonfirmasi.
- Persyaratan dan alur resmi.
- Jadwal dan tautan kanal pendaftaran resmi jika tersedia.
- Kontak bantuan resmi.

Jangan membuat pendaftaran, pengumpulan dokumen identitas, pembayaran, atau seleksi mandiri sebelum ada kebutuhan, dasar kebijakan, persetujuan sekolah, dan tinjauan keamanan/privasi.

### 5.8 Kontak

- Alamat sekolah yang terverifikasi.
- Email dan nomor telepon resmi yang disetujui.
- Peta/lokasi.
- Jam layanan hanya jika dikonfirmasi.
- Formulir aspirasi/kontak hanya jika ada penanggung jawab, kebijakan retensi, dan prosedur penanganan.

## 6. CMS dan administrasi internal

### Modul prioritas

- Dashboard ringkasan konten.
- Manajemen halaman.
- Manajemen berita.
- Manajemen pengumuman.
- Manajemen agenda.
- Manajemen galeri dan media.
- Manajemen prestasi.
- Manajemen guru/staf.
- Manajemen program/ekstrakurikuler.
- Manajemen dokumen unduhan.
- Manajemen menu/banner/footer.
- Manajemen SEO dasar.
- Manajemen pengguna, role, dan permission.
- Audit log.

### Workflow konten

Status yang disarankan: `draft`, `submitted`, `in_review`, `revision_required`, `approved`, `scheduled`, `published`, `archived`.

Pemisahan hak publikasi harus dapat dikonfigurasi. Kontributor tidak otomatis memperoleh izin publikasi. Perubahan konten yang sudah terbit perlu jejak revisi.

### Role awal

- `super_admin`: konfigurasi, akun, role, keamanan, dan administrasi sistem.
- `school_admin`: pengelolaan konten dan publikasi sesuai penugasan.
- `editor`: pemeriksaan dan persetujuan konten.
- `contributor`: membuat/mengirim konten.

Role hanya baseline. Sekolah harus menyetujui siapa yang memegang setiap role. Terapkan prinsip least privilege.

## 7. Fitur nonfungsional

- Mobile-first dan responsive.
- SEO dasar untuk halaman publik.
- Aksesibilitas dengan WCAG 2.2 AA sebagai sasaran desain/pengujian.
- Performa baik pada koneksi yang tidak selalu cepat.
- Validasi server-side.
- Keamanan autentikasi, sesi, upload, dan administrasi.
- HTTPS pada production.
- Backup database dan media dengan uji restore.
- Monitoring error dan ketersediaan.
- Bahasa utama Indonesia.
- Tanggal/waktu ditampilkan sesuai konteks Indonesia dan zona `Asia/Jakarta`.
- Antarmuka admin sederhana untuk petugas nonteknis.

## 8. Di luar lingkup rilis awal

- Sistem nilai/rapor.
- Absensi siswa/guru.
- LMS/e-learning.
- Chat pribadi siswa-guru.
- Pembayaran online.
- Aplikasi mobile native.
- Database lengkap siswa dan orang tua.
- Portal login siswa/orang tua.
- Sistem pendaftaran/seleksi PPDB mandiri.
- Integrasi AI yang menghasilkan atau menerbitkan informasi otomatis.

Fitur tersebut dapat dipertimbangkan pada fase terpisah setelah kebutuhan, pemilik proses, biaya, risiko, dan kebijakan data dinilai.

## 9. Kriteria penerimaan rilis awal

1. Menu utama berfungsi dan tidak mengarah ke halaman kosong.
2. Halaman publik utama memiliki metadata dan judul yang sesuai.
3. Tampilan diuji pada ukuran ponsel, tablet, dan desktop.
4. Konten sekolah yang tampil telah diverifikasi oleh penanggung jawab.
5. Tidak ada konten contoh/placeholder yang tertinggal di production.
6. Formulir yang aktif memiliki validasi, proteksi spam, dan penanggung jawab.
7. CMS menerapkan otorisasi server-side untuk setiap aksi.
8. Kontributor tidak dapat menerbitkan langsung kecuali diizinkan secara eksplisit.
9. Upload membatasi ukuran/jenis file dan memeriksa konten file.
10. Backup dan prosedur pemulihan sudah diuji.
11. Tidak ada secret di repository atau bundle frontend.
12. Lint, typecheck, test, dan build berhasil atau kegagalan yang tersisa didokumentasikan dan disetujui.

## 10. Pertanyaan yang wajib dijawab sekolah sebelum rilis

- Siapa penanggung jawab resmi website?
- Siapa kepala sekolah yang harus ditampilkan dan apakah beliau menyetujui profil/sambutan?
- Apa visi, misi, sejarah, dan tujuan resmi yang boleh dipublikasikan?
- Data guru/staf mana yang boleh ditampilkan?
- Bagaimana izin publikasi foto/video siswa diperoleh dan disimpan?
- Kanal PPDB resmi apa yang harus dirujuk?
- Nomor telepon, email, akun sosial, jam layanan, dan alamat mana yang resmi?
- Siapa yang menjadi Super Admin, Admin Sekolah, Editor, dan Kontributor?
- Siapa yang memeriksa aspirasi/kontak masuk dan berapa lama data disimpan?
- Hosting/domain dan siapa pemilik akun administrasinya?
