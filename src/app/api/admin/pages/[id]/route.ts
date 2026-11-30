import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { PagePayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminPage,
  getAdminPageDetail,
  updateAdminPage,
} from "@/server/services/admin-pages.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("pages.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await getAdminPageDetail(id);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.pages.detail");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "pages.edit");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = PagePayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminPage(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.pages.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "pages.delete");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminPage(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.pages.delete");
  }
}
