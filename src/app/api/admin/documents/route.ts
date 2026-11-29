import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { DocumentPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("documents.read");
    if (!guard.ok) return guard.response;

    const items = await prisma.document.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        media: {
          select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
        },
      },
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.documents.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "documents.manage");
    if (!guard.ok) return guard.response;

    const parsed = DocumentPayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.document.findUnique({ where: { slug: c }, select: { id: true } });
      return Boolean(found);
    });

    const created = await prisma.document.create({
      data: {
        title: parsed.title,
        slug,
        category: parsed.category,
        description: parsed.description ?? null,
        mediaId: parsed.mediaId,
        isPublic: parsed.isPublic,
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
      action: "document.created",
      entityType: "document",
      entityId: created.id,
      summary: `Menambahkan dokumen "${created.title}" (publik: ${created.isPublic}).`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.documents.create");
  }
}
