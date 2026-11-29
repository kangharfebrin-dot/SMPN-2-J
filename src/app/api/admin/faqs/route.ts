import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { FaqPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("faq.manage");
    if (!guard.ok) return guard.response;

    const items = await prisma.faq.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.faqs.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "faq.manage");
    if (!guard.ok) return guard.response;

    const parsed = FaqPayloadSchema.parse(await request.json());
    const created = await prisma.faq.create({
      data: {
        question: parsed.question,
        answerHtml: sanitizeRichHtml(parsed.answerHtml),
        category: parsed.category,
        sortOrder: parsed.sortOrder,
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
      action: "faq.created",
      entityType: "faq",
      entityId: created.id,
      summary: `Menambahkan FAQ "${created.question}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.faqs.create");
  }
}
