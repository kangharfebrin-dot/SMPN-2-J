import { verifyRequestOrigin } from "@/lib/auth/session";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { NewsPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminNews,
  getAdminNewsDetail,
  updateAdminNews,
} from "@/server/services/admin-news.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await getAdminNewsDetail(id);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.news.detail");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak: origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = NewsPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminNews(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.news.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "news.delete");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminNews(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.news.delete");
  }
}
