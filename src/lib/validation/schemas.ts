import { z } from "zod";
import { CONTENT_STATUSES } from "@/lib/workflow/content-status";

export const LoginSchema = z.object({
  email: z.string().trim().email("Alamat email tidak valid.").toLowerCase(),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi."),
  newPassword: z.string().min(12, "Kata sandi baru minimal 12 karakter."),
});

export const NewsPayloadSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(180),
  slug: z.string().trim().max(180).optional(),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(500),
  bodyHtml: z.string().trim().min(20, "Isi berita minimal 20 karakter."),
  categoryId: z.string().uuid("Kategori tidak valid."),
  coverMediaId: z.string().uuid().nullable().optional(),
  authorDisplayName: z.string().trim().max(120).nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  seoTitle: z.string().trim().max(160).nullable().optional(),
  seoDescription: z.string().trim().max(300).nullable().optional(),
  scheduledFor: z.string().datetime().nullable().optional(),
  supportingMediaIds: z.array(z.string().uuid()).optional(),
});

export const StatusTransitionSchema = z.object({
  status: z.enum(CONTENT_STATUSES),
  reviewNotes: z.string().trim().max(1000).nullable().optional(),
  scheduledFor: z.string().datetime().nullable().optional(),
});

export const PagePayloadSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(2).max(160),
  sectionGroup: z
    .enum(["profil", "akademik", "ppdb", "kebijakan", "umum"])
    .default("umum"),
  summary: z.string().trim().max(500).nullable().optional(),
  bodyHtml: z.string().trim().min(1),
  seoTitle: z.string().trim().max(160).nullable().optional(),
  seoDescription: z.string().trim().max(300).nullable().optional(),
});

export const AnnouncementPayloadSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: z.string().trim().max(180).optional(),
  category: z.string().trim().min(2).max(60).default("umum"),
  priority: z.enum(["normal", "important", "urgent"]).default("normal"),
  summary: z.string().trim().min(10).max(400),
  bodyHtml: z.string().trim().min(10),
  startsAt: z.string().datetime().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});

export const EventPayloadSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: z.string().trim().max(180).optional(),
  category: z.string().trim().min(2).max(60).default("sekolah"),
  description: z.string().trim().min(10).max(3000),
  location: z.string().trim().max(200).nullable().optional(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime().nullable().optional(),
  isAllDay: z.boolean().default(false),
  eventStatus: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).default("upcoming"),
});

export const TeacherPayloadSchema = z.object({
  fullName: z.string().trim().min(3).max(150),
  category: z.enum(["pimpinan", "guru", "tenaga_kependidikan"]),
  positionTitle: z.string().trim().min(2).max(150),
  subject: z.string().trim().max(150).nullable().optional(),
  bio: z.string().trim().max(1500).nullable().optional(),
  photoMediaId: z.string().uuid().nullable().optional(),
  publicationApproved: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const ProgramPayloadSchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z.string().trim().max(180).optional(),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(400),
  descriptionHtml: z.string().trim().min(10),
  coverMediaId: z.string().uuid().nullable().optional(),
  scheduleInfo: z.string().trim().max(200).nullable().optional(),
  isFeatured: z.boolean().default(false),
  status: z.enum(CONTENT_STATUSES).default("draft"),
});

export const ExtracurricularPayloadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(150).optional(),
  category: z.string().trim().min(2).max(60).default("umum"),
  description: z.string().trim().min(10).max(2000),
  coachName: z.string().trim().max(120).nullable().optional(),
  schedule: z.string().trim().max(200).nullable().optional(),
  location: z.string().trim().max(150).nullable().optional(),
  coverMediaId: z.string().uuid().nullable().optional(),
  isActive: z.boolean().default(true),
  status: z.enum(CONTENT_STATUSES).default("draft"),
});

export const AchievementPayloadSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: z.string().trim().max(180).optional(),
  category: z.string().trim().min(2).max(80),
  level: z.enum([
    "sekolah",
    "kecamatan",
    "kabupaten",
    "provinsi",
    "nasional",
    "internasional",
  ]),
  year: z.coerce.number().int().min(1997).max(2100),
  achievedAt: z.string().datetime().nullable().optional(),
  awardResult: z.string().trim().min(2).max(120),
  recipientDisplay: z.string().trim().max(160).nullable().optional(),
  description: z.string().trim().min(10).max(2000),
  evidenceNote: z.string().trim().min(5, "Catatan bukti/konfirmasi wajib diisi.").max(300),
  mediaId: z.string().uuid().nullable().optional(),
  status: z.enum(CONTENT_STATUSES).default("draft"),
});

export const GalleryAlbumPayloadSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().max(180).optional(),
  category: z.string().trim().min(2).max(60),
  year: z.coerce.number().int().min(1997).max(2100),
  eventDate: z.string().datetime().nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  coverMediaId: z.string().uuid().nullable().optional(),
  consentVerified: z.boolean().default(false),
  status: z.enum(CONTENT_STATUSES).default("draft"),
  items: z
    .array(
      z.object({
        mediaId: z.string().uuid(),
        caption: z.string().trim().max(240).nullable().optional(),
      }),
    )
    .optional(),
});

export const DocumentPayloadSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(180).optional(),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().max(600).nullable().optional(),
  mediaId: z.string().uuid(),
  isPublic: z.boolean().default(false),
  status: z.enum(CONTENT_STATUSES).default("draft"),
});

export const FaqPayloadSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answerHtml: z.string().trim().min(5),
  category: z.string().trim().min(2).max(80),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const AspirationCreateSchema = z.object({
  senderName: z.string().trim().max(120).optional().default(""),
  senderRole: z
    .enum(["orang_tua", "calon_siswa", "siswa", "alumni", "masyarakat", "lainnya"])
    .optional()
    .default("masyarakat"),
  senderContact: z.string().trim().max(120).optional().default(""),
  category: z.enum([
    "informasi_sekolah",
    "fasilitas",
    "pembelajaran",
    "ppdb",
    "pelayanan",
    "koreksi_data_privasi",
    "lainnya",
  ]),
  subject: z.string().trim().min(5, "Subjek minimal 5 karakter.").max(160),
  message: z.string().trim().min(15, "Isi aspirasi minimal 15 karakter.").max(3000),
  privacyAccepted: z.literal(true, {
    message: "Anda harus menyetujui pemberitahuan privasi sebelum mengirim.",
  }),
  website: z.string().max(0).optional(), // Honeypot field must remain empty
});

export const AspirationUpdateSchema = z.object({
  status: z.enum(["new", "in_review", "responded", "archived"]),
  internalNotes: z.string().trim().max(2000).nullable().optional(),
  anonymize: z.boolean().optional(),
});

export const PpdbPayloadSchema = z.object({
  academicYear: z.string().trim().max(40).nullable().optional(),
  isActivePeriod: z.boolean().default(false),
  overviewHtml: z.string().trim().nullable().optional(),
  requirementsJson: z.array(z.string().trim().min(1)).default([]),
  scheduleJson: z
    .array(
      z.object({
        stage: z.string().trim().min(1),
        dateRange: z.string().trim().min(1),
        note: z.string().trim().optional().default(""),
      }),
    )
    .default([]),
  flowStepsJson: z
    .array(
      z.object({
        stepNumber: z.coerce.number().int().positive(),
        title: z.string().trim().min(1),
        description: z.string().trim().min(1),
      }),
    )
    .default([]),
  requiredDocumentsJson: z.array(z.string().trim().min(1)).default([]),
  officialInfoUrl: z.string().url().nullable().optional().or(z.literal("")),
  officialRegistrationUrl: z.string().url().nullable().optional().or(z.literal("")),
  contactInfo: z.string().trim().max(300).nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const CreateUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(12),
  roleKey: z.enum(["super_admin", "school_admin", "editor", "contributor"]),
  isActive: z.boolean().default(true),
});

export const UpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  roleKey: z.enum(["super_admin", "school_admin", "editor", "contributor"]).optional(),
  isActive: z.boolean().optional(),
  revokeSessions: z.boolean().optional(),
});
