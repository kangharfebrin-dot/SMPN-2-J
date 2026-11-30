import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { TeacherPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminTeacher,
  updateAdminTeacher,
} from "@/server/services/admin-school-entities.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "teachers.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = TeacherPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminTeacher(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.teachers.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "teachers.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminTeacher(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.teachers.delete");
  }
}
