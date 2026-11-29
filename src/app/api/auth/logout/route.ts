import {
  clearSessionCookie,
  getCurrentSession,
  getRequestClientIpHash,
  revokeSessionById,
  verifyRequestOrigin,
} from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { errorResponse, okResponse } from "@/lib/http/responses";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return errorResponse("Origin tidak valid.", 403);
  }

  const session = await getCurrentSession();
  const ipHash = await getRequestClientIpHash();

  if (session) {
    await revokeSessionById(session.sessionId);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      action: "auth.logout",
      entityType: "session",
      entityId: session.sessionId,
      summary: "Pengguna keluar dari panel admin.",
      ipHash,
    });
  }

  await clearSessionCookie();
  return okResponse({ loggedOut: true });
}
