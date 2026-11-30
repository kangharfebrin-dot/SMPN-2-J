import {
  getCurrentSession,
  getRequestClientIpHash,
  verifyRequestOrigin,
} from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { logoutSession } from "@/server/services/auth.service";

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const [session, ipHash] = await Promise.all([
      getCurrentSession(),
      getRequestClientIpHash(),
    ]);

    const result = await logoutSession(session, ipHash);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "auth.logout");
  }
}
