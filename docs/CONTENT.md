# CONTENT — Sumber Data Tunggal SMP Negeri 2 Juwangi

Dokumen ini adalah **satu-satunya sumber acuan data faktual sekolah** untuk proyek ini sampai pihak sekolah menyediakan sumber data resmi lain yang disetujui. Coding agent harus membaca dokumen ini sebelum membuat teks, komponen, metadata, seed data, atau konten sekolah.

> Aturan: `null` berarti belum tersedia/belum dikonfirmasi. Jangan mengganti `null` dengan tebakan. Informasi dari direktori pihak ketiga tidak boleh dianggap sebagai persetujuan sekolah.

## 1. Data terverifikasi

Pemeriksaan referensi resmi Kemendikdasmen dilakukan pada 29 November 2026.

| Field | Nilai | Status |
|---|---|---|
| Nama resmi | SMP NEGERI 2 JUWANGI | Terverifikasi |
| NPSN | 20308482 | Terverifikasi |
| Status | Negeri | Terverifikasi |
| Jenjang | SMP | Terverifikasi |
| Alamat | Jl. Kayen Baru No. 1 | Terverifikasi |
| Desa/Kelurahan | Kayen | Terverifikasi |
| Kecamatan | Juwangi | Terverifikasi |
| Kabupaten | Boyolali | Terverifikasi |
| Provinsi | Jawa Tengah | Terverifikasi |
| Tanggal pendirian | 1 Juli 1997 | Terverifikasi pada referensi Kemendikdasmen |
| Email | smpn2juwang@gmail.com | Tercantum pada referensi Kemendikdasmen; minta sekolah mengonfirmasi email masih aktif dan boleh dipublikasikan |
| Koordinat peta | -7.1913, 110.7722 | Tercantum pada referensi Kemendikdasmen |
| Website | Belum tercantum pada referensi yang diperiksa | Perlu konfirmasi domain resmi |

Sumber utama:
- https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20308482
- https://referensi.data.kemendikdasmen.go.id/pendidikan/dikdas/030919/3/jf/6/s1

## 2. Data kanonis untuk implementasi

Blok YAML berikut menjadi representasi terstruktur dari data sekolah. Pertahankan satu sumber ini selama fase perencanaan. Saat implementasi, pindahkan ke modul data/konfigurasi aplikasi dengan persetujuan dan tanpa membuat salinan yang saling berbeda.

```yaml
school:
  official_name: "SMP NEGERI 2 JUWANGI"
  display_name: "SMP Negeri 2 Juwangi"
  short_name: "SMPN 2 Juwangi"
  npsn: "20308482"
  status: "Negeri"
  education_level: "SMP"
  established_date: "1997-07-01"
  address:
    street: "Jl. Kayen Baru No. 1"
    village: "Kayen"
    district: "Juwangi"
    regency: "Boyolali"
    province: "Jawa Tengah"
    postal_code: null
    country: "Indonesia"
  contact:
    email: "smpn2juwang@gmail.com"
    email_publication_approved: false
    phone: null
    whatsapp: null
    official_website: null
    social_media: []
  location:
    latitude: -7.1913
    longitude: 110.7722
    map_link: null
  leadership:
    principal_name: null
    principal_title: "Kepala Sekolah"
    principal_photo: null
    principal_welcome: null
  academic:
    vision: null
    mission: []
    goals: []
    curriculum: null
    academic_calendar_url: null
  statistics:
    student_count: null
    teacher_count: null
    staff_count: null
    class_count: null
    last_verified_at: null
  organization:
    structure_image: null
    departments: []
  programs: []
  extracurriculars: []
  facilities: []
  achievements: []
  assets:
    official_logo: null
    favicon: null
    hero_photos: []
    approved_gallery_albums: []
  ppdb:
    current_period: null
    official_information_url: null
    official_registration_url: null
    requirements: []
    schedule: []
    contact: null
  governance:
    website_owner: null
    content_approver: null
    privacy_contact: null
    photo_publication_policy_url: null
```

## 3. Data yang belum boleh dibuat sendiri

Semua data di bawah harus diminta dari sekolah atau sumber resmi yang dapat diverifikasi:

- Logo resmi resolusi tinggi dan aturan pemakaiannya.
- Foto gedung, ruang, fasilitas, guru, dan kegiatan.
- Nama kepala sekolah dan sambutan resmi.
- Visi, misi, tujuan, sejarah naratif, dan program unggulan.
- Nama guru/tenaga kependidikan, jabatan, foto, dan persetujuan publikasi.
- Jumlah siswa, guru, staf, kelas, dan rombongan belajar beserta tanggal pembaruan.
- Kurikulum dan kalender akademik yang berlaku.
- Nama ekstrakurikuler, pembina, jadwal, dan status aktif.
- Prestasi, tingkat lomba, nama penerima, tahun, dan bukti pendukung.
- Nomor telepon, WhatsApp, media sosial, jam layanan, dan kontak PPDB.
- Ketentuan, jadwal, persyaratan, dan tautan PPDB periode berjalan.
- Persetujuan penggunaan foto/video siswa dan pihak lain.

## 4. Aturan konten sementara

- Jangan tampilkan field `null` pada website publik.
- Bagian yang belum siap lebih baik disembunyikan daripada diisi teks rekaan.
- Konten demo harus jelas diberi label `DEMO` dan tidak boleh ikut production.
- Statistik harus mencantumkan tanggal pembaruan.
- Prestasi harus memiliki bukti atau konfirmasi dari sekolah.
- Foto siswa memerlukan pemeriksaan izin dan kebijakan sekolah sebelum publikasi.
- Alamat/email/koordinat pada tabel di atas tetap perlu dikonfirmasi oleh sekolah menjelang peluncuran.
- Semua konten publik harus memiliki status persetujuan dan penanggung jawab.

## 5. Template permintaan data ke sekolah

Gunakan daftar ini ketika mengumpulkan materi:

1. Logo resmi (SVG/PNG) dan panduan identitas.
2. Profil identitas dan dokumen sejarah.
3. Visi, misi, tujuan, dan program sekolah.
4. Nama/foto/jabatan kepala sekolah serta sambutan yang disetujui.
5. Daftar guru dan tenaga kependidikan yang boleh dipublikasikan.
6. Daftar fasilitas dan program aktif.
7. Daftar ekstrakurikuler.
8. Berita dan prestasi yang memiliki tanggal serta bukti.
9. Foto/video yang memiliki izin publikasi.
10. Kontak, media sosial, lokasi, dan jam layanan.
11. Dokumen dan informasi PPDB resmi.
12. Nama petugas website dan matriks hak akses.
13. Kebijakan privasi, retensi data, dan persetujuan dokumentasi.
