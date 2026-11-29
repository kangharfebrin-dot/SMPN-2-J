# AGENTS.md — Panduan Utama Proyek

## 1. Identitas proyek

Proyek ini adalah website resmi SMP Negeri 2 Juwangi, Kabupaten Boyolali, Jawa Tengah. Tujuan utamanya adalah menyediakan informasi sekolah yang akurat, mudah ditemukan, mudah diakses melalui ponsel, serta mudah dikelola oleh petugas sekolah.

Paket ini merupakan **dokumen perencanaan**, bukan aplikasi yang sudah berjalan. Jangan mengklaim fitur telah tersedia sebelum kode dan pengujiannya benar-benar ada.

## 2. Urutan membaca dokumen

Sebelum mengerjakan tugas:

1. Baca dokumen ini.
2. Baca `docs/PRD.md` untuk tujuan, pengguna, halaman, batas ruang lingkup, dan kriteria penerimaan.
3. Baca `docs/CONTENT.md` sebagai satu-satunya sumber data faktual sekolah dalam paket ini.
4. Baca `docs/DESIGN.md` untuk token visual dan pola UI.
5. Baca `docs/ARCHITECTURE.md` sebelum mengubah struktur atau dependensi.
6. Ikuti seluruh aturan di `.agent/rules/`.
7. Jika tugas sesuai, jalankan prosedur di `.agent/workflows/`.

## 3. Aturan inti yang tidak boleh dilanggar

- **Jangan mengarang fakta sekolah.** Jangan membuat nama kepala sekolah, guru, visi-misi, jumlah siswa, jumlah guru, fasilitas, prestasi, kegiatan, nomor telepon, akun media sosial, atau jadwal tanpa sumber/konfirmasi.
- Perlakukan `docs/CONTENT.md` sebagai sumber data tunggal. Jika suatu nilai `null` atau berstatus `[PERLU KONFIRMASI]`, tampilkan placeholder editorial hanya di lingkungan pengembangan atau sembunyikan bagian tersebut di website publik.
- Jangan pernah memasukkan data pribadi siswa atau orang tua ke halaman publik, source code, seed data, log, fixture, atau screenshot pengujian.
- Foto atau video yang menampilkan siswa hanya boleh dipublikasikan setelah sekolah memastikan dasar izin/persetujuan dan kelayakan publikasinya.
- Jangan mengarang prestasi, kutipan sambutan, program unggulan, fasilitas, testimoni, agenda, maupun pengumuman.
- Jangan menambahkan fitur di luar `docs/PRD.md` tanpa menjelaskan kebutuhan, dampak keamanan/privasi, dan meminta persetujuan pemilik proyek.
- Jangan mengubah stack, struktur inti, skema database, mekanisme autentikasi, atau konfigurasi deployment secara besar-besaran tanpa menjelaskan alasan dan dampaknya terlebih dahulu.
- Jangan menjalankan migrasi destruktif, menghapus data, mengubah DNS, mengunggah ke production, atau menjalankan perintah yang berdampak pada layanan nyata tanpa persetujuan eksplisit.
- Jangan menaruh secret, token, password, private key, atau kredensial di repository.
- Jangan menganggap seluruh informasi di internet benar. Utamakan sumber sekolah dan sumber pemerintah; catat sumber serta tanggal verifikasi.

## 4. Prinsip produk

1. Akurat: informasi resmi harus dapat ditelusuri sumbernya.
2. Ramah pengguna: mudah dipakai oleh siswa, orang tua, calon siswa, alumni, dan masyarakat.
3. Mobile-first: pengalaman ponsel menjadi prioritas.
4. Aman dan privat: minimalkan pengumpulan data dan batasi akses.
5. Mudah dikelola: petugas sekolah dapat memperbarui konten tanpa mengubah kode.
6. Ringan dan inklusif: cepat, responsif, dapat diakses, dan tidak bergantung pada animasi berat.
7. Bertahap: jangan membangun sistem akademik penuh sebagai bagian dari website informasi.

## 5. Cara bekerja

- Periksa kondisi repository sebelum mengubah file.
- Kerjakan perubahan terkecil yang menyelesaikan kebutuhan.
- Ikuti pola komponen, penamaan, dan arsitektur yang sudah ada.
- Validasi input di server, bukan hanya di browser.
- Tambahkan atau perbarui tes untuk perilaku yang berubah.
- Jalankan lint, typecheck, test, dan build yang tersedia.
- Jangan mengklaim tes lulus jika perintah tidak dijalankan atau gagal.
- Jangan menonaktifkan tes, lint, typecheck, keamanan, atau aksesibilitas hanya untuk membuat build terlihat berhasil.
- Laporkan perubahan, alasan, hasil tes, risiko, serta data yang masih perlu dikonfirmasi.

## 6. Dokumen terkait

- Kebutuhan produk: `docs/PRD.md`
- Sumber data sekolah: `docs/CONTENT.md`
- Pedoman visual: `docs/DESIGN.md`
- Stack dan struktur sistem: `docs/ARCHITECTURE.md`
- Tahapan implementasi: `docs/IMPLEMENTATION-PLAN.md`
- Aturan kode: `.agent/rules/coding-style.md`
- Aturan UI/UX: `.agent/rules/ui-ux.md`
- Aturan privasi dan konten: `.agent/rules/privacy-content.md`
- Workflow halaman: `.agent/workflows/add-page.md`
- Workflow berita: `.agent/workflows/add-news.md`
- Workflow deployment: `.agent/workflows/deploy.md`
