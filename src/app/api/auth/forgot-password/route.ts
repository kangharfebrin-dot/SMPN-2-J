import { z } from "zod";
import { getRequestClientIpHash, verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { requestPasswordReset } from "@/server/services/auth.service";

const ForgotSchema = z.object({
  email: z.string().trim().email("Alamat email tidak valid.").toLowerCase(),
});

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const body = await request.json();
    const { email } = ForgotSchema.parse(body);
    const ipHash = await getRequestClientIpHash();

    const result = await requestPasswordReset({ email, ipHash });
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "auth.forgot-password");
  }
}
