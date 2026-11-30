import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { ExtracurricularPayloadSchema } from "@/lib/validation/schemas";
import {
  createAdminExtracurricular,
  listAdminExtracurriculars,
} from "@/server/services/admin-school-entities.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const items = await listAdminExtracurriculars();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const parsed = ExtracurricularPayloadSchema.parse(await request.json());
    const created = await createAdminExtracurricular(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.create");
  }
}
