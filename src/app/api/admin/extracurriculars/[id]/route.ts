import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { ExtracurricularPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminExtracurricular,
  updateAdminExtracurricular,
} from "@/server/services/admin-school-entities.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = ExtracurricularPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminExtracurricular(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminExtracurricular(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.delete");
  }
}
