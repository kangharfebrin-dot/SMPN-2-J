import { verifyRequestOrigin } from "@/lib/auth/session";
import { guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { StatusTransitionSchema } from "@/lib/validation/schemas";
import { transitionAdminNews } from "@/server/services/admin-news.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = StatusTransitionSchema.parse(await request.json());
    const updated = await transitionAdminNews(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.news.transition");
  }
}
