import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { TeacherPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("teachers.manage");
    if (!guard.ok) return guard.response;

    const items = await prisma.teacherProfile.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { fullName: "asc" }],
      include: { photoMedia: { select: { id: true, altText: true } } },
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.teachers.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "teachers.manage");
    if (!guard.ok) return guard.response;

    const parsed = TeacherPayloadSchema.parse(await request.json());
    const created = await prisma.teacherProfile.create({
      data: {
        ...parsed,
        subject: parsed.subject ?? null,
        bio: parsed.bio ?? null,
        photoMediaId: parsed.photoMediaId ?? null,
        updatedById: guard.session.user.id,
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "teacher.created",
      entityType: "teacher",
      entityId: created.id,
      summary: `Menambahkan profil guru/staf "${created.fullName}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.teachers.create");
  }
}
