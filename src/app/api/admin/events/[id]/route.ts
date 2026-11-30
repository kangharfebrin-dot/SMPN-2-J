import { verifyRequestOrigin } from "@/lib/auth/session";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { EventPayloadSchema } from "@/lib/validation/schemas";
import { deleteAdminEvent, updateAdminEvent } from "@/server/services/admin-events.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak: origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("events.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = EventPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminEvent(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.events.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "events.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminEvent(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.events.delete");
  }
}
