import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireApiSession, verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";

const MarkReadSchema = z.object({
  id: z.string().uuid().optional(),
  markAll: z.boolean().optional(),
});

export async function GET() {
  try {
    const auth = await requireApiSession("dashboard.view");
    if (!auth.ok) return errorResponse(auth.error, auth.status);

    const items = await prisma.notification.findMany({
      where: { userId: auth.session.user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    });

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

    if (markAll) {
      await prisma.notification.updateMany({
        where: { userId: auth.session.user.id, isRead: false },
        data: { isRead: true },
      });
    } else if (id) {
      await prisma.notification.updateMany({
        where: { id, userId: auth.session.user.id },
        data: { isRead: true },
      });
    }

    return okResponse({ updated: true });
  } catch (err) {
    return handleApiError(err, "admin.notifications.markRead");
  }
}
