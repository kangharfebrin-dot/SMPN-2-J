import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { PagePayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("pages.read");
    if (!guard.ok) return guard.response;

    const search = request.nextUrl.searchParams.get("search")?.trim();
    const items = await prisma.page.findMany({
      where: {
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { slug: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ sectionGroup: "asc" }, { title: "asc" }],
    });

    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.pages.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "pages.create");
    if (!guard.ok) return guard.response;

    const parsed = PagePayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.page.findUnique({ where: { slug: c }, select: { id: true } });
      return Boolean(found);
    });

    const created = await prisma.page.create({
      data: {
        title: parsed.title,
        slug,
        sectionGroup: parsed.sectionGroup,
        summary: parsed.summary ?? null,
        bodyHtml: sanitizeRichHtml(parsed.bodyHtml),
        seoTitle: parsed.seoTitle ?? null,
        seoDescription: parsed.seoDescription ?? null,
        status: "draft",
        authorId: guard.session.user.id,
        updatedById: guard.session.user.id,
      },
    });

    await recordContentRevision({
      entityType: "page",
      entityId: created.id,
      snapshot: {
        title: created.title,
        slug: created.slug,
        summary: created.summary,
        bodyHtml: created.bodyHtml,
        status: created.status,
      },
      changeSummary: "Membuat halaman baru",
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "page.created",
      entityType: "page",
      entityId: created.id,
      summary: `Membuat halaman "${created.title}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.pages.create");
  }
}
