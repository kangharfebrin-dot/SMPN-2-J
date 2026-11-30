import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { ProgramPayloadSchema } from "@/lib/validation/schemas";
import {
  createAdminProgram,
  listAdminPrograms,
} from "@/server/services/admin-school-entities.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("programs.manage");
    if (!guard.ok) return guard.response;

    const items = await listAdminPrograms();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.programs.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "programs.manage");
    if (!guard.ok) return guard.response;

    const parsed = ProgramPayloadSchema.parse(await request.json());
    const created = await createAdminProgram(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.programs.create");
  }
}
