import { verifyRequestOrigin } from "@/lib/auth/session";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { AnnouncementPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminAnnouncement,
  updateAdminAnnouncement,
} from "@/server/services/admin-announcements.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak: origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("announcements.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = AnnouncementPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminAnnouncement(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.announcements.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "announcements.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminAnnouncement(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.announcements.delete");
  }
}
