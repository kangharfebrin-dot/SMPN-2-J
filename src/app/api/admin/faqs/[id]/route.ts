import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { FaqPayloadSchema } from "@/lib/validation/schemas";
import { deleteAdminFaq, updateAdminFaq } from "@/server/services/admin-school-entities.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "faq.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = FaqPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminFaq(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.faqs.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "faq.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminFaq(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.faqs.delete");
  }
}
