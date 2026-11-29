import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { AchievementPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("achievements.manage");
    if (!guard.ok) return guard.response;

    const items = await prisma.achievement.findMany({
      orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
      include: { media: { select: { id: true, altText: true } } },
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.achievements.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "achievements.manage");
    if (!guard.ok) return guard.response;

    const parsed = AchievementPayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.achievement.findUnique({
        where: { slug: c },
        select: { id: true },
      });
      return Boolean(found);
    });

    const created = await prisma.achievement.create({
      data: {
        title: parsed.title,
        slug,
        category: parsed.category,
        level: parsed.level,
        year: parsed.year,
        achievedAt: parsed.achievedAt ? new Date(parsed.achievedAt) : null,
        awardResult: parsed.awardResult,
        recipientDisplay: parsed.recipientDisplay ?? null,
        description: parsed.description,
        evidenceNote: parsed.evidenceNote,
        mediaId: parsed.mediaId ?? null,
        status: parsed.status,
        authorId: guard.session.user.id,
        ...(parsed.status === "published"
          ? { approvedById: guard.session.user.id, publishedAt: new Date() }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "achievement.created",
      entityType: "achievement",
      entityId: created.id,
      summary: `Menambahkan prestasi "${created.title}" (${created.year}).`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.achievements.create");
  }
}
