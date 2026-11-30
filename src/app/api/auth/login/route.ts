import {
  getRequestClientIpHash,
  getRequestUserAgent,
  verifyRequestOrigin,
} from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { LoginSchema } from "@/lib/validation/schemas";
import { loginWithCredentials } from "@/server/services/auth.service";

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak: origin tidak valid.", 403);
    }

    const body = await request.json();
    const { email, password } = LoginSchema.parse(body);
    const [ipHash, userAgent] = await Promise.all([
      getRequestClientIpHash(),
      getRequestUserAgent(),
    ]);

    const result = await loginWithCredentials({
      email,
      password,
      ipHash,
      userAgent,
    });

    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "auth.login");
  }
}
