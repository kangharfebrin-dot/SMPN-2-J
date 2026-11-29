import { z } from "zod";

/**
 * Canonical school profile schema matching `docs/CONTENT.md` strictly.
 * Unverified values MUST remain `null`, `false`, or `[]`.
 */
export const SchoolProfileSchema = z.object({
  officialName: z.string().min(1),
  displayName: z.string().min(1),
  shortName: z.string().min(1),
  npsn: z.string().min(1),
  status: z.string().min(1),
  educationLevel: z.string().min(1),
  establishedDate: z.string().min(1),
  address: z.object({
    street: z.string().min(1),
    village: z.string().min(1),
    district: z.string().min(1),
    regency: z.string().min(1),
    province: z.string().min(1),
    postalCode: z.string().nullable(),
    country: z.string().min(1),
  }),
  contact: z.object({
    email: z.string().email().nullable(),
    emailPublicationApproved: z.boolean(),
    phone: z.string().nullable(),
    whatsapp: z.string().nullable(),
    officialWebsite: z.string().url().nullable(),
    serviceHours: z.string().nullable(),
    socialMedia: z.array(
      z.object({
        platform: z.string().min(1),
        label: z.string().min(1),
        url: z.string().url(),
      }),
    ),
  }),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
    mapLink: z.string().url().nullable(),
  }),
  leadership: z.object({
    principalName: z.string().nullable(),
    principalTitle: z.string().min(1),
    principalPhotoMediaId: z.string().nullable(),
    principalWelcome: z.string().nullable(),
  }),
  academic: z.object({
    vision: z.string().nullable(),
    mission: z.array(z.string()),
    goals: z.array(z.string()),
    curriculum: z.string().nullable(),
    academicCalendarUrl: z.string().nullable(),
  }),
  statistics: z.object({
    studentCount: z.number().int().nonnegative().nullable(),
    teacherCount: z.number().int().nonnegative().nullable(),
    staffCount: z.number().int().nonnegative().nullable(),
    classCount: z.number().int().nonnegative().nullable(),
    lastVerifiedAt: z.string().nullable(),
  }),
  organization: z.object({
    structureImageMediaId: z.string().nullable(),
    departments: z.array(
      z.object({
        name: z.string().min(1),
        lead: z.string().nullable(),
        description: z.string().nullable(),
      }),
    ),
  }),
  assets: z.object({
    officialLogoMediaId: z.string().nullable(),
    heroPhotoMediaId: z.string().nullable(),
  }),
  governance: z.object({
    websiteOwner: z.string().nullable(),
    contentApprover: z.string().nullable(),
    privacyContact: z.string().nullable(),
    photoPublicationPolicyUrl: z.string().nullable(),
  }),
  seo: z.object({
    defaultTitle: z.string().min(1),
    defaultDescription: z.string().min(1),
    announcementBannerText: z.string().nullable(),
    announcementBannerLink: z.string().nullable(),
  }),
  referenceSources: z.array(
    z.object({
      label: z.string().min(1),
      url: z.string().url(),
      verifiedAt: z.string().min(1),
    }),
  ),
});

export type SchoolProfileConfig = z.infer<typeof SchoolProfileSchema>;

/**
 * Single canonical baseline derived directly from `docs/CONTENT.md`
 * (verified 29 November 2026 via Kemendikdasmen).
 */
export const CANONICAL_SCHOOL_PROFILE: SchoolProfileConfig = {
  officialName: "SMP NEGERI 2 JUWANGI",
  displayName: "SMP Negeri 2 Juwangi",
  shortName: "SMPN 2 Juwangi",
  npsn: "20308482",
  status: "Negeri",
  educationLevel: "SMP",
  establishedDate: "1997-07-01",
  address: {
    street: "Jl. Kayen Baru No. 1",
    village: "Kayen",
    district: "Juwangi",
    regency: "Boyolali",
    province: "Jawa Tengah",
    postalCode: null,
    country: "Indonesia",
  },
  contact: {
    email: "smpn2juwang@gmail.com",
    emailPublicationApproved: false,
    phone: null,
    whatsapp: null,
    officialWebsite: null,
    serviceHours: null,
    socialMedia: [],
  },
  location: {
    latitude: -7.1913,
    longitude: 110.7722,
    mapLink: null,
  },
  leadership: {
    principalName: null,
    principalTitle: "Kepala Sekolah",
    principalPhotoMediaId: null,
    principalWelcome: null,
  },
  academic: {
    vision: null,
    mission: [],
    goals: [],
    curriculum: null,
    academicCalendarUrl: null,
  },
  statistics: {
    studentCount: null,
    teacherCount: null,
    staffCount: null,
    classCount: null,
    lastVerifiedAt: null,
  },
  organization: {
    structureImageMediaId: null,
    departments: [],
  },
  assets: {
    officialLogoMediaId: null,
    heroPhotoMediaId: null,
  },
  governance: {
    websiteOwner: null,
    contentApprover: null,
    privacyContact: null,
    photoPublicationPolicyUrl: null,
  },
  seo: {
    defaultTitle: "SMP Negeri 2 Juwangi — Website Resmi Sekolah",
    defaultDescription:
      "Pusat informasi resmi SMP Negeri 2 Juwangi (NPSN 20308482), Desa Kayen, Kecamatan Juwangi, Kabupaten Boyolali, Jawa Tengah.",
    announcementBannerText: null,
    announcementBannerLink: null,
  },
  referenceSources: [
    {
      label: "Referensi Satuan Pendidikan Kemendikdasmen (NPSN 20308482)",
      url: "https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20308482",
      verifiedAt: "2026-11-29",
    },
    {
      label: "Daftar Satuan Pendidikan Kecamatan Juwangi — Kemendikdasmen",
      url: "https://referensi.data.kemendikdasmen.go.id/pendidikan/dikdas/030919/3/jf/6/s1",
      verifiedAt: "2026-11-29",
    },
  ],
};

export interface DataReadinessItem {
  key: string;
  label: string;
  completed: boolean;
  note: string;
}

export function evaluateSchoolDataReadiness(
  profile: SchoolProfileConfig,
): DataReadinessItem[] {
  return [
    {
      key: "official_logo",
      label: "Logo Resmi Sekolah",
      completed: Boolean(profile.assets.officialLogoMediaId),
      note: "Diperlukan untuk identitas visual resmi dan penyesuaian final palet warna.",
    },
    {
      key: "hero_photo",
      label: "Foto Hero Resmi Sekolah",
      completed: Boolean(profile.assets.heroPhotoMediaId),
      note: "Gunakan foto gedung/lingkungan SMP Negeri 2 Juwangi yang telah disetujui.",
    },
    {
      key: "principal",
      label: "Profil & Sambutan Kepala Sekolah",
      completed: Boolean(
        profile.leadership.principalName && profile.leadership.principalWelcome,
      ),
      note: "Memerlukan persetujuan nama, jabatan, foto, dan teks sambutan.",
    },
    {
      key: "vision_mission",
      label: "Visi, Misi, dan Tujuan Sekolah",
      completed: Boolean(
        profile.academic.vision && profile.academic.mission.length > 0,
      ),
      note: "Kosongkan di publik sampai dokumen resmi disetujui.",
    },
    {
      key: "statistics",
      label: "Statistik Sekolah Terverifikasi",
      completed: Boolean(
        profile.statistics.lastVerifiedAt &&
          (profile.statistics.studentCount !== null ||
            profile.statistics.teacherCount !== null),
      ),
      note: "Statistik jumlah siswa/guru hanya ditampilkan bila tanggal verifikasi diisi.",
    },
    {
      key: "contact_approval",
      label: "Konfirmasi Publikasi Email/Kontak Resmi",
      completed: Boolean(
        profile.contact.emailPublicationApproved ||
          profile.contact.phone ||
          profile.contact.whatsapp,
      ),
      note: "Email dari referensi Kemendikdasmen (smpn2juwang@gmail.com) menunggu persetujuan publikasi.",
    },
    {
      key: "governance",
      label: "Penanggung Jawab Website & Privasi",
      completed: Boolean(
        profile.governance.websiteOwner &&
          profile.governance.contentApprover &&
          profile.governance.privacyContact,
      ),
      note: "Diperlukan sebelum peluncuran resmi website.",
    },
  ];
}
