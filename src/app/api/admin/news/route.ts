import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { NewsPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ensureUniqueSlug, parsePagination } from "@/server/services/content-helpers";
import { recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 15);
    const status = sp.get("status")?.trim();
    const search = sp.get("search")?.trim();
    const categoryId = sp.get("categoryId")?.trim();

    const where = {
      deletedAt: null,
      ...(status ? { status: status as never } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { excerpt: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total, categories] = await Promise.all([
      prisma.news.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
        include: {
          category: true,
          author: { select: { id: true, name: true } },
          coverMedia: { select: { id: true, altText: true, originalName: true } },
        },
      }),
      prisma.news.count({ where }),
      prisma.newsCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories,
    });
  } catch (err) {
    return handleApiError(err, "admin.news.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "news.create");
    if (!guard.ok) return guard.response;

    const body = await request.json();
    const parsed = NewsPayloadSchema.parse(body);

    const categoryExists = await prisma.newsCategory.findUnique({
      where: { id: parsed.categoryId },
    });
    if (!categoryExists) {
      return errorResponse("Kategori berita tidak ditemukan.", 400);
    }

    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.news.findUnique({ where: { slug: c }, select: { id: true } });
      return Boolean(found);
    });

    const cleanBody = sanitizeRichHtml(parsed.bodyHtml);

    const created = await prisma.$transaction(async (tx) => {
      const news = await tx.news.create({
        data: {
          title: parsed.title,
          slug,
          excerpt: parsed.excerpt,
          bodyHtml: cleanBody,
          categoryId: parsed.categoryId,
          coverMediaId: parsed.coverMediaId ?? null,
          authorDisplayName: parsed.authorDisplayName ?? guard.session.user.name,
          isFeatured: parsed.isFeatured,
          seoTitle: parsed.seoTitle ?? null,
          seoDescription: parsed.seoDescription ?? null,
          scheduledFor: parsed.scheduledFor ? new Date(parsed.scheduledFor) : null,
          status: "draft",
          authorId: guard.session.user.id,
        },
      });

      if (parsed.supportingMediaIds && parsed.supportingMediaIds.length > 0) {
        await tx.newsMedia.createMany({
          data: parsed.supportingMediaIds.map((mediaId, index) => ({
            newsId: news.id,
            mediaId,
            sortOrder: index,
          })),
        });
      }

      return news;
    });

    await recordContentRevision({
      entityType: "news",
      entityId: created.id,
      snapshot: {
        title: created.title,
        slug: created.slug,
        excerpt: created.excerpt,
        bodyHtml: created.bodyHtml,
        status: created.status,
      },
      changeSummary: "Membuat draft berita awal",
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "news.created",
      entityType: "news",
      entityId: created.id,
      summary: `Membuat draft berita "${created.title}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.news.create");
  }
}
