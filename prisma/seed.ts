import { PrismaClient, Prisma } from "@prisma/client";
import {
  DEFAULT_ROLES,
  PERMISSION_CATALOG,
  type RoleKey,
} from "../src/lib/auth/permissions";
import { CANONICAL_SCHOOL_PROFILE } from "../src/lib/content/canonical-school";

const prisma = new PrismaClient();

const INITIAL_NEWS_CATEGORIES = [
  {
    name: "Kegiatan Sekolah",
    slug: "kegiatan-sekolah",
    description: "Informasi kegiatan resmi sekolah yang telah diverifikasi.",
    sortOrder: 1,
  },
  {
    name: "Pengumuman Akademik",
    slug: "pengumuman-akademik",
    description: "Pemberitahuan resmi terkait pembelajaran dan kalender sekolah.",
    sortOrder: 2,
  },
  {
    name: "Prestasi",
    slug: "prestasi",
    description: "Laporan pencapaian resmi peserta didik dan sekolah.",
    sortOrder: 3,
  },
  {
    name: "Kesiswaan",
    slug: "kesiswaan",
    description: "Aktivitas OSIS, ekstrakurikuler, dan pembinaan siswa.",
    sortOrder: 4,
  },
  {
    name: "Informasi Umum",
    slug: "informasi-umum",
    description: "Berita dan informasi publik lainnya mengenai sekolah.",
    sortOrder: 5,
  },
];

const INITIAL_PAGES = [
  {
    slug: "profil-identitas",
    title: "Identitas Sekolah",
    sectionGroup: "profil",
    summary:
      "Data identitas resmi SMP Negeri 2 Juwangi berdasarkan referensi satuan pendidikan Kemendikdasmen.",
    bodyHtml:
      "<p>Halaman ini menyajikan identitas pokok SMP Negeri 2 Juwangi sesuai data referensi resmi Kemendikdasmen yang diperiksa pada 29 November 2026. Pembaruan lebih lanjut dapat dilakukan oleh admin sekolah melalui CMS setelah verifikasi internal.</p>",
    status: "published" as const,
    publishedAt: new Date("2026-11-29T00:00:00.000Z"),
  },
  {
    slug: "profil-sejarah",
    title: "Sejarah SMP Negeri 2 Juwangi",
    sectionGroup: "profil",
    summary: "Riwayat pendirian dan perjalanan SMP Negeri 2 Juwangi.",
    bodyHtml:
      "<p>Narasi sejarah resmi SMP Negeri 2 Juwangi belum diinputkan. Sekolah tercatat berdiri sejak 1 Juli 1997 menurut referensi Kemendikdasmen. Lengkapi dan setujui naskah sejarah melalui panel admin sebelum diterbitkan.</p>",
    status: "draft" as const,
    publishedAt: null,
  },
  {
    slug: "profil-visi-misi",
    title: "Visi, Misi, dan Tujuan Sekolah",
    sectionGroup: "profil",
    summary: "Visi, misi, dan tujuan resmi SMP Negeri 2 Juwangi.",
    bodyHtml:
      "<p>Visi, misi, dan tujuan resmi SMP Negeri 2 Juwangi menunggu pengisian dan pengesahan pengelola sekolah di CMS.</p>",
    status: "draft" as const,
    publishedAt: null,
  },
  {
    slug: "profil-struktur-organisasi",
    title: "Struktur Organisasi",
    sectionGroup: "profil",
    summary: "Susunan organisasi dan pembagian tugas SMP Negeri 2 Juwangi.",
    bodyHtml:
      "<p>Bagan dan daftar struktur organisasi belum dilengkapi oleh admin sekolah.</p>",
    status: "draft" as const,
    publishedAt: null,
  },
  {
    slug: "profil-kepala-sekolah",
    title: "Profil dan Sambutan Kepala Sekolah",
    sectionGroup: "profil",
    summary: "Profil resmi dan sambutan Kepala SMP Negeri 2 Juwangi.",
    bodyHtml:
      "<p>Nama, foto, dan teks sambutan kepala sekolah menunggu konfirmasi dan persetujuan resmi dari pihak sekolah.</p>",
    status: "draft" as const,
    publishedAt: null,
  },
  {
    slug: "profil-fasilitas",
    title: "Sarana dan Prasarana Sekolah",
    sectionGroup: "profil",
    summary: "Informasi fasilitas pembelajaran dan pendukung di SMP Negeri 2 Juwangi.",
    bodyHtml:
      "<p>Daftar sarana dan prasarana resmi SMP Negeri 2 Juwangi belum dilengkapi oleh admin sekolah.</p>",
    status: "draft" as const,
    publishedAt: null,
  },
  {
    slug: "akademik",
    title: "Informasi Akademik",
    sectionGroup: "akademik",
    summary: "Kurikulum, kalender akademik, dan program pembelajaran SMP Negeri 2 Juwangi.",
    bodyHtml:
      "<p>Informasi kurikulum berlaku dan program pembelajaran menunggu verifikasi resmi pihak sekolah melalui CMS.</p>",
    status: "draft" as const,
    publishedAt: null,
  },
  {
    slug: "kebijakan-privasi",
    title: "Kebijakan Privasi",
    sectionGroup: "kebijakan",
    summary:
      "Penjelasan praktik pengumpulan, penyimpanan, dan perlindungan data pada website resmi SMP Negeri 2 Juwangi.",
    bodyHtml: `
      <p><strong>Catatan Peninjauan:</strong> Dokumen ini disusun berdasarkan praktik teknis sistem saat ini dan memerlukan peninjauan serta pengesahan resmi pihak SMP Negeri 2 Juwangi sebelum peluncuran produksi.</p>
      <h2>1. Prinsip Minimisasi Data</h2>
      <p>Website publik SMP Negeri 2 Juwangi dirancang sebagai pusat informasi tanpa pendaftaran akun siswa atau orang tua. Pengunjung dapat membaca profil, berita, pengumuman, agenda, dan dokumen publik tanpa masuk atau menyerahkan data pribadi.</p>
      <h2>2. Data pada Formulir Aspirasi</h2>
      <p>Ketika pengunjung mengirimkan pesan melalui halaman Aspirasi, sistem hanya mengumpulkan informasi yang secara sukarela diisikan (subjek, kategori, pesan, serta nama/peran/kontak opsional). Pengiriman tidak ditampilkan secara otomatis ke publik dan hanya dapat diakses oleh pengelola berwenang.</p>
      <h2>3. Cookie dan Analitik</h2>
      <p>Website publik tidak menggunakan cookie pelacakan iklan. Cookie <code>HttpOnly</code> hanya digunakan untuk sesi autentikasi petugas pada halaman administrasi (<code>/admin</code>). Penghitung kunjungan halaman dicatat secara agregat harian tanpa menyimpan alamat IP mentah maupun identitas pengunjung.</p>
      <h2>4. Perlindungan Data Anak dan Dokumentasi</h2>
      <p>Sistem tidak memublikasikan NISN, NIK, alamat rumah, nomor telepon pribadi, nilai, absensi, atau data pribadi siswa. Publikasi foto atau album kegiatan di CMS mewajibkan penandaan verifikasi izin publikasi oleh petugas berwenang. Permintaan koreksi atau penurunan media dapat diajukan melalui halaman Aspirasi atau kontak resmi sekolah.</p>
    `.trim(),
    status: "published" as const,
    publishedAt: new Date("2026-11-29T00:00:00.000Z"),
  },
  {
    slug: "ketentuan-penggunaan",
    title: "Ketentuan Penggunaan",
    sectionGroup: "kebijakan",
    summary:
      "Ketentuan umum penggunaan layanan informasi digital SMP Negeri 2 Juwangi.",
    bodyHtml: `
      <p><strong>Catatan Peninjauan:</strong> Ketentuan ini disiapkan sebagai draf operasional sistem dan perlu ditinjau oleh pihak sekolah sebelum rilis produksi.</p>
      <h2>1. Tujuan Layanan</h2>
      <p>Website ini menyediakan informasi resmi, berita kegiatan, pengumuman, agenda, dokumen publik, serta kanal aspirasi untuk masyarakat, orang tua/wali, siswa, alumni, dan calon peserta didik.</p>
      <h2>2. Ketepatan Informasi dan PPDB</h2>
      <p>Informasi mengenai Penerimaan Peserta Didik Baru (PPDB) di website ini bersifat informatif dan merujuk pada ketentuan serta kanal pendaftaran resmi pemerintah daerah apabila telah tersedia dan disahkan.</p>
      <h2>3. Penggunaan yang Wajar</h2>
      <p>Pengguna dilarang melakukan upaya akses tidak sah ke panel administrasi, pengiriman spam otomatis, penyalahgunaan formulir aspirasi, atau pemanfaatan ulang dokumentasi sekolah tanpa izin resmi.</p>
    `.trim(),
    status: "published" as const,
    publishedAt: new Date("2026-11-29T00:00:00.000Z"),
  },
  {
    slug: "aksesibilitas",
    title: "Pernyataan Aksesibilitas",
    sectionGroup: "kebijakan",
    summary:
      "Komitmen dan standar aksesibilitas digital website resmi SMP Negeri 2 Juwangi.",
    bodyHtml: `
      <p><strong>Catatan Peninjauan:</strong> Pernyataan ini menggambarkan sasaran desain dan implementasi teknis website serta terbuka untuk masukan dan verifikasi berkala.</p>
      <h2>1. Sasaran Aksesibilitas</h2>
      <p>Website dikembangkan dengan mengacu pada prinsip keteraksesan <strong>WCAG 2.2 tingkat AA</strong> sejauh relevan, meliputi struktur HTML semantik, urutan heading konsisten, dukungan navigasi keyboard penuh, indikator fokus yang jelas, kontras warna yang terbaca, teks alternatif pada gambar informatif, dan penghormatan terhadap preferensi <code>prefers-reduced-motion</code>.</p>
      <h2>2. Dukungan Perangkat</h2>
      <p>Antarmuka dirancang dengan pendekatan <em>mobile-first</em> agar nyaman diakses melalui ponsel berlayar kecil, tablet, maupun komputer desktop pada berbagai kecepatan koneksi.</p>
      <h2>3. Pelaporan Kendala Akses</h2>
      <p>Apabila Anda mengalami hambatan dalam mengakses informasi atau dokumen di website ini, silakan kirim laporan melalui halaman Aspirasi dengan memilih kategori Pelayanan.</p>
    `.trim(),
    status: "published" as const,
    publishedAt: new Date("2026-11-29T00:00:00.000Z"),
  },
];

async function seed() {
  console.log("[seed] Memulai seed sistem non-fiktif SMP Negeri 2 Juwangi...");

  // 1. Permissions
  for (const perm of PERMISSION_CATALOG) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      create: perm,
      update: { module: perm.module, description: perm.description },
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const permByKey = new Map(allPermissions.map((p) => [p.key, p.id]));

  // 2. Roles & RolePermissions
  for (const roleKey of Object.keys(DEFAULT_ROLES) as RoleKey[]) {
    const def = DEFAULT_ROLES[roleKey];
    const role = await prisma.role.upsert({
      where: { key: def.key },
      create: {
        key: def.key,
        name: def.name,
        description: def.description,
        isSystem: true,
      },
      update: {
        name: def.name,
        description: def.description,
      },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    const links = def.permissions
      .map((permKey) => permByKey.get(permKey))
      .filter((id): id is string => Boolean(id))
      .map((permissionId) => ({ roleId: role.id, permissionId }));

    if (links.length > 0) {
      await prisma.rolePermission.createMany({ data: links, skipDuplicates: true });
    }
  }

  // 3. News categories
  for (const cat of INITIAL_NEWS_CATEGORIES) {
    await prisma.newsCategory.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
    });
  }

  // 4. Canonical school settings (only create if not already customized)
  await prisma.siteSetting.upsert({
    where: { key: "school_profile" },
    create: {
      key: "school_profile",
      data: CANONICAL_SCHOOL_PROFILE as unknown as Prisma.InputJsonValue,
    },
    update: {},
  });

  // 5. PPDB baseline (no invented schedule/quotas)
  await prisma.ppdbInfo.upsert({
    where: { key: "default" },
    create: {
      key: "default",
      academicYear: null,
      isActivePeriod: false,
      overviewHtml: null,
      requirementsJson: [],
      scheduleJson: [],
      flowStepsJson: [],
      requiredDocumentsJson: [],
      officialInfoUrl: null,
      officialRegistrationUrl: null,
      contactInfo: null,
      status: "draft",
    },
    update: {},
  });

  // 6. Initial pages (verified identity + technical policy pages + draft placeholders for school input)
  for (const page of INITIAL_PAGES) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      create: page,
      update: {},
    });
  }

  console.log("[seed] Seed selesai. Tidak ada akun admin default atau data sekolah fiktif yang dibuat.");
}

seed()
  .catch((err) => {
    console.error("[seed] Gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
