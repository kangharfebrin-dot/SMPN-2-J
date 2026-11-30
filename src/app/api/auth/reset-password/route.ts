import { z } from "zod";
import { getRequestClientIpHash, verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { resetPasswordWithToken } from "@/server/services/auth.service";

const ResetPasswordSchema = z.object({
  token: z.string().min(20, "Token tidak valid."),
  newPassword: z.string().min(12, "Kata sandi baru minimal 12 karakter."),
});

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const body = await request.json();
    const { token, newPassword } = ResetPasswordSchema.parse(body);
    const ipHash = await getRequestClientIpHash();

    const result = await resetPasswordWithToken({
      token,
      newPassword,
      ipHash,
    });

    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "auth.reset-password");
  }
}
