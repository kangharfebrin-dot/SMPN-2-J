import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { AspirationUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteAdminAspiration,
  updateAdminAspiration,
} from "@/server/services/admin-system.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "aspirations.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = AspirationUpdateSchema.parse(await request.json());
    const updated = await updateAdminAspiration(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.aspirations.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "aspirations.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminAspiration(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.aspirations.delete");
  }
}
