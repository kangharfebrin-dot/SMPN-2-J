import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { EventPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug, parsePagination } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("events.read");
    if (!guard.ok) return guard.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 15);
    const search = sp.get("search")?.trim();
    const status = sp.get("status")?.trim();

    const where = {
      ...(status ? { status: status as never } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { location: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: { startAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.event.count({ where }),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err, "admin.events.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "events.create");
    if (!guard.ok) return guard.response;

    const parsed = EventPayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.event.findUnique({ where: { slug: c }, select: { id: true } });
      return Boolean(found);
    });

    const created = await prisma.event.create({
      data: {
        title: parsed.title,
        slug,
        category: parsed.category,
        description: parsed.description,
        location: parsed.location ?? null,
        startAt: new Date(parsed.startAt),
        endAt: parsed.endAt ? new Date(parsed.endAt) : null,
        isAllDay: parsed.isAllDay,
        eventStatus: parsed.eventStatus,
        status: "draft",
        authorId: guard.session.user.id,
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "event.created",
      entityType: "event",
      entityId: created.id,
      summary: `Membuat draft agenda "${created.title}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.events.create");
  }
}
