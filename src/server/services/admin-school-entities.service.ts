import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { NotFoundError } from "@/lib/http/errors";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import type {
  AchievementPayloadSchema,
  ExtracurricularPayloadSchema,
  FaqPayloadSchema,
  ProgramPayloadSchema,
  TeacherPayloadSchema,
} from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { schoolEntitiesRepository } from "@/server/repositories/school-entities.repository";

type TeacherPayload = z.infer<typeof TeacherPayloadSchema>;
type ProgramPayload = z.infer<typeof ProgramPayloadSchema>;
type ExtracurricularPayload = z.infer<typeof ExtracurricularPayloadSchema>;
type AchievementPayload = z.infer<typeof AchievementPayloadSchema>;
type FaqPayload = z.infer<typeof FaqPayloadSchema>;

// --- Teachers ---
export async function listAdminTeachers() {
  return schoolEntitiesRepository.listTeachers();
}

export async function createAdminTeacher(
  payload: TeacherPayload,
  session: AuthenticatedSession,
) {
  const created = await schoolEntitiesRepository.createTeacher({
    ...payload,
    subject: payload.subject ?? null,
    bio: payload.bio ?? null,
    photoMediaId: payload.photoMediaId ?? null,
    updatedById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "teacher.created",
    entityType: "teacher",
    entityId: created.id,
    summary: `Menambahkan profil guru/staf "${created.fullName}".`,
  });

  return created;
}

export async function updateAdminTeacher(
  id: string,
  payload: Partial<TeacherPayload>,
  session: AuthenticatedSession,
) {
  const existing = await schoolEntitiesRepository.findTeacherById(id);
  if (!existing) throw new NotFoundError("Data guru/staf tidak ditemukan.");

  const updated = await schoolEntitiesRepository.updateTeacher(id, {
    ...payload,
    updatedById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "teacher.updated",
    entityType: "teacher",
    entityId: id,
    summary: `Memperbarui profil guru/staf "${updated.fullName}".`,
  });

  return updated;
}

export async function deleteAdminTeacher(id: string, session: AuthenticatedSession) {
  const existing = await schoolEntitiesRepository.findTeacherById(id);
  if (!existing) throw new NotFoundError("Data guru/staf tidak ditemukan.");

  await schoolEntitiesRepository.deleteTeacher(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "teacher.deleted",
    entityType: "teacher",
    entityId: id,
    summary: `Menghapus profil guru/staf "${existing.fullName}".`,
  });

  return { deleted: true };
}

// --- Programs ---
export async function listAdminPrograms() {
  return schoolEntitiesRepository.listPrograms();
}

export async function createAdminProgram(
  payload: ProgramPayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.name, async (c) =>
    Boolean(await schoolEntitiesRepository.findProgramBySlug(c)),
  );

  const created = await schoolEntitiesRepository.createProgram({
    name: payload.name,
    slug,
    category: payload.category,
    summary: payload.summary,
    descriptionHtml: sanitizeRichHtml(payload.descriptionHtml),
    coverMediaId: payload.coverMediaId ?? null,
    scheduleInfo: payload.scheduleInfo ?? null,
    isFeatured: payload.isFeatured,
    status: payload.status,
    authorId: session.user.id,
    ...(payload.status === "published"
      ? { approvedById: session.user.id, publishedAt: new Date() }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "program.created",
    entityType: "program",
    entityId: created.id,
    summary: `Menambahkan program sekolah "${created.name}".`,
  });

  return created;
}

export async function updateAdminProgram(
  id: string,
  payload: Partial<ProgramPayload>,
  session: AuthenticatedSession,
) {
  const existing = await schoolEntitiesRepository.findProgramById(id);
  if (!existing) throw new NotFoundError("Program tidak ditemukan.");

  const updated = await schoolEntitiesRepository.updateProgram(id, {
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.summary !== undefined ? { summary: payload.summary } : {}),
    ...(payload.descriptionHtml !== undefined
      ? { descriptionHtml: sanitizeRichHtml(payload.descriptionHtml) }
      : {}),
    ...(payload.coverMediaId !== undefined ? { coverMediaId: payload.coverMediaId } : {}),
    ...(payload.scheduleInfo !== undefined ? { scheduleInfo: payload.scheduleInfo } : {}),
    ...(payload.isFeatured !== undefined ? { isFeatured: payload.isFeatured } : {}),
    ...(payload.status !== undefined
      ? {
          status: payload.status,
          ...(payload.status === "published" && !existing.publishedAt
            ? { publishedAt: new Date(), approvedById: session.user.id }
            : {}),
        }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "program.updated",
    entityType: "program",
    entityId: id,
    summary: `Memperbarui program "${updated.name}".`,
  });

  return updated;
}

export async function deleteAdminProgram(id: string, session: AuthenticatedSession) {
  const existing = await schoolEntitiesRepository.findProgramById(id);
  if (!existing) throw new NotFoundError("Program tidak ditemukan.");

  await schoolEntitiesRepository.deleteProgram(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "program.deleted",
    entityType: "program",
    entityId: id,
    summary: `Menghapus program "${existing.name}".`,
  });

  return { deleted: true };
}

// --- Extracurriculars ---
export async function listAdminExtracurriculars() {
  return schoolEntitiesRepository.listExtracurriculars();
}

export async function createAdminExtracurricular(
  payload: ExtracurricularPayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.name, async (c) =>
    Boolean(await schoolEntitiesRepository.findExtracurricularBySlug(c)),
  );

  const created = await schoolEntitiesRepository.createExtracurricular({
    ...payload,
    slug,
    coachName: payload.coachName ?? null,
    schedule: payload.schedule ?? null,
    location: payload.location ?? null,
    coverMediaId: payload.coverMediaId ?? null,
    authorId: session.user.id,
    ...(payload.status === "published"
      ? { approvedById: session.user.id, publishedAt: new Date() }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "extracurricular.created",
    entityType: "extracurricular",
    entityId: created.id,
    summary: `Menambahkan ekstrakurikuler "${created.name}".`,
  });

  return created;
}

export async function updateAdminExtracurricular(
  id: string,
  payload: Partial<ExtracurricularPayload>,
  session: AuthenticatedSession,
) {
  const existing = await schoolEntitiesRepository.findExtracurricularById(id);
  if (!existing) throw new NotFoundError("Ekstrakurikuler tidak ditemukan.");

  const updated = await schoolEntitiesRepository.updateExtracurricular(id, {
    ...payload,
    ...(payload.status === "published" && !existing.publishedAt
      ? { publishedAt: new Date(), approvedById: session.user.id }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "extracurricular.updated",
    entityType: "extracurricular",
    entityId: id,
    summary: `Memperbarui ekstrakurikuler "${updated.name}".`,
  });

  return updated;
}

export async function deleteAdminExtracurricular(
  id: string,
  session: AuthenticatedSession,
) {
  const existing = await schoolEntitiesRepository.findExtracurricularById(id);
  if (!existing) throw new NotFoundError("Ekstrakurikuler tidak ditemukan.");

  await schoolEntitiesRepository.deleteExtracurricular(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "extracurricular.deleted",
    entityType: "extracurricular",
    entityId: id,
    summary: `Menghapus ekstrakurikuler "${existing.name}".`,
  });

  return { deleted: true };
}

// --- Achievements ---
export async function listAdminAchievements() {
  return schoolEntitiesRepository.listAchievements();
}

export async function createAdminAchievement(
  payload: AchievementPayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (c) =>
    Boolean(await schoolEntitiesRepository.findAchievementBySlug(c)),
  );

  const created = await schoolEntitiesRepository.createAchievement({
    title: payload.title,
    slug,
    category: payload.category,
    level: payload.level,
    year: payload.year,
    achievedAt: payload.achievedAt ? new Date(payload.achievedAt) : null,
    awardResult: payload.awardResult,
    recipientDisplay: payload.recipientDisplay ?? null,
    description: payload.description,
    evidenceNote: payload.evidenceNote,
    mediaId: payload.mediaId ?? null,
    status: payload.status,
    authorId: session.user.id,
    ...(payload.status === "published"
      ? { approvedById: session.user.id, publishedAt: new Date() }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "achievement.created",
    entityType: "achievement",
    entityId: created.id,
    summary: `Menambahkan prestasi "${created.title}" (${created.year}).`,
  });

  return created;
}

export async function updateAdminAchievement(
  id: string,
  payload: Partial<AchievementPayload>,
  session: AuthenticatedSession,
) {
  const existing = await schoolEntitiesRepository.findAchievementById(id);
  if (!existing) throw new NotFoundError("Data prestasi tidak ditemukan.");

  const updated = await schoolEntitiesRepository.updateAchievement(id, {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.level !== undefined ? { level: payload.level } : {}),
    ...(payload.year !== undefined ? { year: payload.year } : {}),
    ...(payload.achievedAt !== undefined
      ? { achievedAt: payload.achievedAt ? new Date(payload.achievedAt) : null }
      : {}),
    ...(payload.awardResult !== undefined ? { awardResult: payload.awardResult } : {}),
    ...(payload.recipientDisplay !== undefined
      ? { recipientDisplay: payload.recipientDisplay }
      : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(payload.evidenceNote !== undefined ? { evidenceNote: payload.evidenceNote } : {}),
    ...(payload.mediaId !== undefined ? { mediaId: payload.mediaId } : {}),
    ...(payload.status !== undefined
      ? {
          status: payload.status,
          ...(payload.status === "published" && !existing.publishedAt
            ? { publishedAt: new Date(), approvedById: session.user.id }
            : {}),
        }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "achievement.updated",
    entityType: "achievement",
    entityId: id,
    summary: `Memperbarui prestasi "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminAchievement(id: string, session: AuthenticatedSession) {
  const existing = await schoolEntitiesRepository.findAchievementById(id);
  if (!existing) throw new NotFoundError("Data prestasi tidak ditemukan.");

  await schoolEntitiesRepository.deleteAchievement(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "achievement.deleted",
    entityType: "achievement",
    entityId: id,
    summary: `Menghapus prestasi "${existing.title}".`,
  });

  return { deleted: true };
}

// --- FAQs ---
export async function listAdminFaqs() {
  return schoolEntitiesRepository.listFaqs();
}

export async function createAdminFaq(
  payload: FaqPayload,
  session: AuthenticatedSession,
) {
  const created = await schoolEntitiesRepository.createFaq({
    question: payload.question,
    answerHtml: sanitizeRichHtml(payload.answerHtml),
    category: payload.category,
    sortOrder: payload.sortOrder,
    status: payload.status,
    authorId: session.user.id,
    ...(payload.status === "published"
      ? { approvedById: session.user.id, publishedAt: new Date() }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "faq.created",
    entityType: "faq",
    entityId: created.id,
    summary: `Menambahkan FAQ "${created.question}".`,
  });

  return created;
}

export async function updateAdminFaq(
  id: string,
  payload: Partial<FaqPayload>,
  session: AuthenticatedSession,
) {
  const existing = await schoolEntitiesRepository.findFaqById(id);
  if (!existing) throw new NotFoundError("FAQ tidak ditemukan.");

  const updated = await schoolEntitiesRepository.updateFaq(id, {
    ...(payload.question !== undefined ? { question: payload.question } : {}),
    ...(payload.answerHtml !== undefined
      ? { answerHtml: sanitizeRichHtml(payload.answerHtml) }
      : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.sortOrder !== undefined ? { sortOrder: payload.sortOrder } : {}),
    ...(payload.status !== undefined
      ? {
          status: payload.status,
          ...(payload.status === "published" && !existing.publishedAt
            ? { publishedAt: new Date(), approvedById: session.user.id }
            : {}),
        }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "faq.updated",
    entityType: "faq",
    entityId: id,
    summary: `Memperbarui FAQ "${updated.question}".`,
  });

  return updated;
}

export async function deleteAdminFaq(id: string, session: AuthenticatedSession) {
  const existing = await schoolEntitiesRepository.findFaqById(id);
  if (!existing) throw new NotFoundError("FAQ tidak ditemukan.");

  await schoolEntitiesRepository.deleteFaq(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "faq.deleted",
    entityType: "faq",
    entityId: id,
    summary: `Menghapus FAQ "${existing.question}".`,
  });

  return { deleted: true };
}
