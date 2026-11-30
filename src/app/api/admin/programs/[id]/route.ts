import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { ProgramPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminProgram,
  updateAdminProgram,
} from "@/server/services/admin-school-entities.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "programs.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = ProgramPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminProgram(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.programs.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "programs.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminProgram(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.programs.delete");
  }
}
