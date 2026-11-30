import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { DocumentPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminDocument,
  updateAdminDocument,
} from "@/server/services/admin-documents.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "documents.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = DocumentPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminDocument(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.documents.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "documents.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminDocument(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.documents.delete");
  }
}
