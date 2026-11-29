# UI/UX Rules

## Prinsip

- Mobile-first: rancang dan uji layar kecil sebelum memperluas ke desktop.
- Gunakan `docs/DESIGN.md` sebagai acuan token, tipografi, dan komponen.
- Palet teal–sage–warm white masih provisional sampai logo resmi dan persetujuan sekolah tersedia.
- Prioritaskan keterbacaan, hierarki, konsistensi, dan kemudahan menemukan informasi.
- Hindari dekorasi, animasi, carousel otomatis, dan efek yang mengganggu.

## Responsive behavior

- Navigasi harus mudah digunakan dengan satu tangan pada ponsel.
- Tidak boleh ada horizontal overflow pada lebar layar umum.
- Tabel harus memiliki alternatif responsive yang dapat dibaca.
- Gambar harus adaptif dan tidak menyebabkan layout shift yang tidak perlu.
- Formulir harus nyaman di layar kecil.

## Accessibility

- Targetkan WCAG 2.2 AA sejauh relevan.
- Gunakan HTML semantik dan urutan heading yang benar.
- Semua kontrol interaktif harus dapat digunakan dengan keyboard.
- Tampilkan focus indicator yang jelas.
- Berikan label yang terhubung ke input.
- Berikan pesan error yang spesifik dan dapat dibaca screen reader.
- Pastikan kontras warna memadai; jangan gunakan Sage/Soft Yellow sebagai teks kecil di atas putih tanpa uji kontras.
- Berikan alt text yang bermakna untuk gambar informatif; gunakan alt kosong untuk gambar dekoratif.
- Jangan menyampaikan informasi hanya melalui warna.
- Hormati `prefers-reduced-motion`.

## Performance

- Optimalkan foto (ukuran, dimensi, format modern, dan responsive source).
- Lazy-load media di luar viewport bila sesuai.
- Jangan lazy-load elemen hero utama yang menjadi Largest Contentful Paint tanpa alasan.
- Batasi JavaScript client dan dependensi UI.
- Hindari video autoplay.
- Ukur Core Web Vitals; jangan mengklaim skor/performa tanpa pengukuran.
- Jadikan LCP <= 2,5 detik, INP <= 200 ms, CLS <= 0,1 sebagai sasaran pengalaman baik pada persentil ke-75 ketika pengukuran tersedia, bukan klaim otomatis.

## Content UX

- Gunakan bahasa Indonesia yang jelas dan ramah.
- Tampilkan tanggal, kategori, dan status secara konsisten.
- Jangan menampilkan menu menuju halaman kosong.
- Buat empty state yang menjelaskan bahwa konten belum tersedia tanpa mengarang.
- CTA harus menjelaskan tindakan yang dilakukan.
- Jangan mengandalkan hover untuk mengungkap fungsi penting.
