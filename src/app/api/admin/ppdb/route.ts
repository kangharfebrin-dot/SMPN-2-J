import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { PpdbPayloadSchema } from "@/lib/validation/schemas";
import {
  getAdminPpdbInfo,
  upsertAdminPpdbInfo,
} from "@/server/services/admin-system.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("ppdb.manage");
    if (!guard.ok) return guard.response;

    const item = await getAdminPpdbInfo();
    return okResponse(item);
  } catch (err) {
    return handleApiError(err, "admin.ppdb.get");
  }
}

export async function PUT(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "ppdb.manage");
    if (!guard.ok) return guard.response;

    const parsed = PpdbPayloadSchema.parse(await request.json());
    const updated = await upsertAdminPpdbInfo(parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.ppdb.update");
  }
}
