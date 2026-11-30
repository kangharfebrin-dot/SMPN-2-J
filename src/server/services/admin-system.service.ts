import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/audit-log";
import {
  evaluateSchoolDataReadiness,
  type SchoolProfileConfig,
} from "@/lib/content/canonical-school";
import { getSchoolProfile, saveSchoolProfile } from "@/lib/content/school-service";
import { NotFoundError } from "@/lib/http/errors";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import type {
  AspirationUpdateSchema,
  PpdbPayloadSchema,
} from "@/lib/validation/schemas";
import { parsePagination } from "@/server/services/content-helpers";
import { systemRepository } from "@/server/repositories/system.repository";

type AspirationUpdatePayload = z.infer<typeof AspirationUpdateSchema>;
type PpdbPayload = z.infer<typeof PpdbPayloadSchema>;

// --- Aspirations ---
export async function listAdminAspirations(searchParams: URLSearchParams) {
  const { page, limit, skip } = parsePagination(searchParams, 20);
  const status = searchParams.get("status")?.trim();

  const where: Prisma.AspirationWhereInput = status ? { status: status as never } : {};
  const [items, total] = await systemRepository.listAspirations({ where, skip, take: limit });

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function updateAdminAspiration(
  id: string,
  payload: AspirationUpdatePayload,
  session: AuthenticatedSession,
) {
  const existing = await systemRepository.findAspirationById(id);
  if (!existing) throw new NotFoundError("Aspirasi tidak ditemukan.");

  const now = new Date();
  const updated = await systemRepository.updateAspiration(id, {
    status: payload.status,
    internalNotes:
      payload.internalNotes !== undefined
        ? payload.internalNotes
        : existing.internalNotes,
    handledById: session.user.id,
    ...(payload.status === "responded" && !existing.respondedAt
      ? { respondedAt: now }
      : {}),
    ...(payload.anonymize
      ? {
          senderName: null,
          senderContact: null,
          anonymizedAt: now,
        }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: payload.anonymize ? "aspiration.anonymized" : "aspiration.updated",
    entityType: "aspiration",
    entityId: id,
    summary: `Memperbarui aspirasi ${existing.trackingCode} (status: ${updated.status}).`,
  });

  return updated;
}

export async function deleteAdminAspiration(id: string, session: AuthenticatedSession) {
  const existing = await systemRepository.findAspirationById(id);
  if (!existing) throw new NotFoundError("Aspirasi tidak ditemukan.");

  await systemRepository.deleteAspiration(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "aspiration.deleted",
    entityType: "aspiration",
    entityId: id,
    summary: `Menghapus aspirasi ${existing.trackingCode} sesuai kebijakan retensi.`,
  });

  return { deleted: true };
}

// --- PPDB ---
export async function getAdminPpdbInfo() {
  return systemRepository.findPpdbDefault();
}

export async function upsertAdminPpdbInfo(
  payload: PpdbPayload,
  session: AuthenticatedSession,
) {
  const cleanOverview = payload.overviewHtml
    ? sanitizeRichHtml(payload.overviewHtml)
    : null;

  const updated = await systemRepository.upsertPpdbDefault({
    create: {
      key: "default",
      academicYear: payload.academicYear ?? null,
      isActivePeriod: payload.isActivePeriod,
      overviewHtml: cleanOverview,
      requirementsJson: payload.requirementsJson as Prisma.InputJsonValue,
      scheduleJson: payload.scheduleJson as Prisma.InputJsonValue,
      flowStepsJson: payload.flowStepsJson as Prisma.InputJsonValue,
      requiredDocumentsJson: payload.requiredDocumentsJson as Prisma.InputJsonValue,
      officialInfoUrl: payload.officialInfoUrl || null,
      officialRegistrationUrl: payload.officialRegistrationUrl || null,
      contactInfo: payload.contactInfo ?? null,
      status: payload.status,
      updatedById: session.user.id,
      ...(payload.status === "published"
        ? { approvedById: session.user.id, publishedAt: new Date() }
        : {}),
    },
    update: {
      academicYear: payload.academicYear ?? null,
      isActivePeriod: payload.isActivePeriod,
      overviewHtml: cleanOverview,
      requirementsJson: payload.requirementsJson as Prisma.InputJsonValue,
      scheduleJson: payload.scheduleJson as Prisma.InputJsonValue,
      flowStepsJson: payload.flowStepsJson as Prisma.InputJsonValue,
      requiredDocumentsJson: payload.requiredDocumentsJson as Prisma.InputJsonValue,
      officialInfoUrl: payload.officialInfoUrl || null,
      officialRegistrationUrl: payload.officialRegistrationUrl || null,
      contactInfo: payload.contactInfo ?? null,
      status: payload.status,
      updatedById: session.user.id,
      ...(payload.status === "published"
        ? { approvedById: session.user.id, publishedAt: new Date() }
        : {}),
    },
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "ppdb.updated",
    entityType: "ppdb",
    entityId: updated.id,
    summary: `Memperbarui informasi PPDB (status: ${updated.status}).`,
  });

  return updated;
}

// --- Settings ---
export async function getAdminSettings() {
  return getSchoolProfile();
}

export async function updateAdminSettings(
  profile: SchoolProfileConfig,
  session: AuthenticatedSession,
) {
  const saved = await saveSchoolProfile(profile, session.user.id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "settings.school_profile_updated",
    entityType: "site_setting",
    summary: "Memperbarui konfigurasi profil dan pengaturan resmi website sekolah.",
  });

  return saved;
}

// --- Notifications ---
export async function listUserNotifications(userId: string, take = 25) {
  return systemRepository.listUserNotifications(userId, take);
}

export async function markNotificationsRead(params: {
  userId: string;
  id?: string;
  markAll?: boolean;
}) {
  if (params.markAll) {
    await systemRepository.markAllNotificationsRead(params.userId);
  } else if (params.id) {
    await systemRepository.markNotificationRead(params.id, params.userId);
  }
  return { updated: true };
}

// --- Audit Logs ---
export async function listAdminAuditLogs(searchParams: URLSearchParams) {
  const { page, limit, skip } = parsePagination(searchParams, 25);
  const entityType = searchParams.get("entityType")?.trim();
  const action = searchParams.get("action")?.trim();

  const where: Prisma.AuditLogWhereInput = {
    ...(entityType ? { entityType } : {}),
    ...(action ? { action: { contains: action, mode: "insensitive" } } : {}),
  };

  const [items, total] = await systemRepository.listAuditLogs({
    where,
    skip,
    take: limit,
  });

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

// --- Backup ---
export async function exportCmsBackupSnapshot(session: AuthenticatedSession) {
  const [
    siteSettings,
    pages,
    newsCategories,
    news,
    announcements,
    events,
    teachers,
    programs,
    extracurriculars,
    achievements,
    galleryAlbums,
    documents,
    faqs,
    ppdbInfo,
  ] = await systemRepository.exportSanitizedSnapshot();

  const snapshot = {
    exportedAt: new Date().toISOString(),
    schemaVersion: "1.0",
    data: {
      siteSettings,
      pages,
      newsCategories,
      news,
      announcements,
      events,
      teachers,
      programs,
      extracurriculars,
      achievements,
      galleryAlbums,
      documents,
      faqs,
      ppdbInfo,
    },
  };

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "backup.exported",
    entityType: "system",
    summary: "Super Admin mengunduh snapshot cadangan konten CMS.",
  });

  return snapshot;
}

// --- Dashboard ---
export async function getAdminDashboardOverview() {
  const now = new Date();
  const [
    profile,
    [
      newsTotal,
      newsDraft,
      newsPending,
      announcementsTotal,
      expiredAnnouncements,
      eventsTotal,
      albumsTotal,
      newAspirations,
      totalPageViewsAgg,
      recentAudit,
    ],
  ] = await Promise.all([getSchoolProfile(), systemRepository.getDashboardCounts(now)]);

  const readiness = evaluateSchoolDataReadiness(profile);
  const completedReadiness = readiness.filter((r) => r.completed).length;

  return {
    newsTotal,
    newsDraft,
    newsPending,
    announcementsTotal,
    expiredAnnouncements,
    eventsTotal,
    albumsTotal,
    newAspirations,
    totalViews: totalPageViewsAgg._sum.views ?? 0,
    recentAudit,
    readiness,
    completedReadiness,
  };
}
