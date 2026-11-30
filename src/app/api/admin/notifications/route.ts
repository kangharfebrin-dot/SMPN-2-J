import { z } from "zod";
import { requireApiSession, verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import {
  listUserNotifications,
  markNotificationsRead,
} from "@/server/services/admin-system.service";

const MarkReadSchema = z.object({
  id: z.string().uuid().optional(),
  markAll: z.boolean().optional(),
});

export async function GET() {
  try {
    const auth = await requireApiSession("dashboard.view");
    if (!auth.ok) return errorResponse(auth.error, auth.status);

    const items = await listUserNotifications(auth.session.user.id, 25);
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.notifications.list");
  }
}

export async function PATCH(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }
    const auth = await requireApiSession("dashboard.view");
    if (!auth.ok) return errorResponse(auth.error, auth.status);

    const { id, markAll } = MarkReadSchema.parse(await request.json());
    const result = await markNotificationsRead({
      userId: auth.session.user.id,
      id,
      markAll,
    });
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.notifications.markRead");
  }
}
