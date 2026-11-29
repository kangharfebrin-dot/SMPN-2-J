import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { PpdbPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("ppdb.manage");
    if (!guard.ok) return guard.response;

    const item = await prisma.ppdbInfo.findUnique({ where: { key: "default" } });
    return okResponse(item);
  } catch (err) {
    return handleApiError(err, "admin.ppdb.get");
  }
}

export async function PUT(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "ppdb.manage");
    if (!guard.ok) return guard.response;

    const parsed = PpdbPayloadSchema.parse(await request.json());
    const cleanOverview = parsed.overviewHtml
      ? sanitizeRichHtml(parsed.overviewHtml)
      : null;

    const updated = await prisma.ppdbInfo.upsert({
      where: { key: "default" },
      create: {
        key: "default",
        academicYear: parsed.academicYear ?? null,
        isActivePeriod: parsed.isActivePeriod,
        overviewHtml: cleanOverview,
        requirementsJson: parsed.requirementsJson as Prisma.InputJsonValue,
        scheduleJson: parsed.scheduleJson as Prisma.InputJsonValue,
        flowStepsJson: parsed.flowStepsJson as Prisma.InputJsonValue,
        requiredDocumentsJson: parsed.requiredDocumentsJson as Prisma.InputJsonValue,
        officialInfoUrl: parsed.officialInfoUrl || null,
        officialRegistrationUrl: parsed.officialRegistrationUrl || null,
        contactInfo: parsed.contactInfo ?? null,
        status: parsed.status,
        updatedById: guard.session.user.id,
        ...(parsed.status === "published"
          ? { approvedById: guard.session.user.id, publishedAt: new Date() }
          : {}),
      },
      update: {
        academicYear: parsed.academicYear ?? null,
        isActivePeriod: parsed.isActivePeriod,
        overviewHtml: cleanOverview,
        requirementsJson: parsed.requirementsJson as Prisma.InputJsonValue,
        scheduleJson: parsed.scheduleJson as Prisma.InputJsonValue,
        flowStepsJson: parsed.flowStepsJson as Prisma.InputJsonValue,
        requiredDocumentsJson: parsed.requiredDocumentsJson as Prisma.InputJsonValue,
        officialInfoUrl: parsed.officialInfoUrl || null,
        officialRegistrationUrl: parsed.officialRegistrationUrl || null,
        contactInfo: parsed.contactInfo ?? null,
        status: parsed.status,
        updatedById: guard.session.user.id,
        ...(parsed.status === "published"
          ? { approvedById: guard.session.user.id, publishedAt: new Date() }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "ppdb.updated",
      entityType: "ppdb",
      entityId: updated.id,
      summary: `Memperbarui informasi PPDB (status: ${updated.status}).`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.ppdb.update");
  }
}
