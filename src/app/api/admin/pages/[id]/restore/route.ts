import { z } from "zod";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { restoreAdminPageRevision } from "@/server/services/admin-pages.service";

const RestoreSchema = z.object({ revisionId: z.string().uuid() });

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "pages.edit");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const { revisionId } = RestoreSchema.parse(await request.json());
    const updated = await restoreAdminPageRevision(id, revisionId, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.pages.restore");
  }
}
