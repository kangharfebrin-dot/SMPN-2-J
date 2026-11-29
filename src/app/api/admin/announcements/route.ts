import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { AnnouncementPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ensureUniqueSlug, parsePagination } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("announcements.read");
    if (!guard.ok) return guard.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 15);
    const search = sp.get("search")?.trim();
    const status = sp.get("status")?.trim();

    const where = {
      deletedAt: null,
      ...(status ? { status: status as never } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { summary: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.announcement.findMany({
        where,
        orderBy: [{ updatedAt: "desc" }],
        skip,
        take: limit,
        include: { author: { select: { id: true, name: true } } },
      }),
      prisma.announcement.count({ where }),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err, "admin.announcements.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "announcements.create");
    if (!guard.ok) return guard.response;

    const parsed = AnnouncementPayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.announcement.findUnique({ where: { slug: c }, select: { id: true } });
      return Boolean(found);
    });

    const created = await prisma.announcement.create({
      data: {
        title: parsed.title,
        slug,
        category: parsed.category,
        priority: parsed.priority,
        summary: parsed.summary,
        bodyHtml: sanitizeRichHtml(parsed.bodyHtml),
        startsAt: parsed.startsAt ? new Date(parsed.startsAt) : null,
        expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null,
        status: "draft",
        authorId: guard.session.user.id,
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "announcement.created",
      entityType: "announcement",
      entityId: created.id,
      summary: `Membuat draft pengumuman "${created.title}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.announcements.create");
  }
}
