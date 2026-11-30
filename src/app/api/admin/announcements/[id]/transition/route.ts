import { verifyRequestOrigin } from "@/lib/auth/session";
import { guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { StatusTransitionSchema } from "@/lib/validation/schemas";
import { transitionAdminAnnouncement } from "@/server/services/admin-announcements.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("announcements.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = StatusTransitionSchema.parse(await request.json());
    const updated = await transitionAdminAnnouncement(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.announcements.transition");
  }
}
