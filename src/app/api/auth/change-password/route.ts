import {
  getRequestClientIpHash,
  getRequestUserAgent,
  requireApiSession,
  verifyRequestOrigin,
} from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { ChangePasswordSchema } from "@/lib/validation/schemas";
import { changeUserPassword } from "@/server/services/auth.service";

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const auth = await requireApiSession();
    if (!auth.ok) {
      return errorResponse(auth.error, auth.status);
    }

    const body = await request.json();
    const { currentPassword, newPassword } = ChangePasswordSchema.parse(body);
    const [ipHash, userAgent] = await Promise.all([
      getRequestClientIpHash(),
      getRequestUserAgent(),
    ]);

    const result = await changeUserPassword({
      userId: auth.session.user.id,
      currentPassword,
      newPassword,
      ipHash,
      userAgent,
    });

    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "auth.change-password");
  }
}
