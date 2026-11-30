import { getCurrentSession } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { getCurrentUserOverview } from "@/server/services/auth.service";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return errorResponse("Belum terautentikasi.", 401);
    }

    const result = await getCurrentUserOverview(session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "auth.me");
  }
}
