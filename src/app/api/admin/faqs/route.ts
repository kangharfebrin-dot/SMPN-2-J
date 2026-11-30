import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { FaqPayloadSchema } from "@/lib/validation/schemas";
import { createAdminFaq, listAdminFaqs } from "@/server/services/admin-school-entities.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("faq.manage");
    if (!guard.ok) return guard.response;

    const items = await listAdminFaqs();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.faqs.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "faq.manage");
    if (!guard.ok) return guard.response;

    const parsed = FaqPayloadSchema.parse(await request.json());
    const created = await createAdminFaq(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.faqs.create");
  }
}
