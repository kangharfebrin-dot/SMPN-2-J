import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError } from "@/lib/http/responses";
import { recordAuditLog } from "@/lib/audit/audit-log";

/**
 * Exports sanitized non-secret CMS snapshot JSON for Super Admin review/backup.
 * Excludes password hashes, session tokens, and password reset tokens.
 */
export async function GET() {
  try {
    const guard = await guardAdminRead("backups.manage");
    if (!guard.ok) return guard.response;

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
    ] = await Promise.all([
      prisma.siteSetting.findMany(),
      prisma.page.findMany(),
      prisma.newsCategory.findMany(),
      prisma.news.findMany(),
      prisma.announcement.findMany(),
      prisma.event.findMany(),
      prisma.teacherProfile.findMany(),
      prisma.program.findMany(),
      prisma.extracurricular.findMany(),
      prisma.achievement.findMany(),
      prisma.galleryAlbum.findMany({ include: { items: true } }),
      prisma.document.findMany(),
      prisma.faq.findMany(),
      prisma.ppdbInfo.findMany(),
    ]);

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
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "backup.exported",
      entityType: "system",
      summary: "Super Admin mengunduh snapshot cadangan konten CMS.",
    });

    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="smpn2j-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err, "admin.backup.export");
  }
}
