import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { errorResponse, okResponse } from "@/lib/http/responses";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return errorResponse("Belum terautentikasi.", 401);
  }

  const unreadNotifications = await prisma.notification.count({
    where: { userId: session.user.id, isRead: false },
  });

  return okResponse({
    user: session.user,
    unreadNotifications,
  });
}
