import { z } from "zod";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { restoreAdminNewsRevision } from "@/server/services/admin-news.service";

const RestoreSchema = z.object({
  revisionId: z.string().uuid(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "news.edit_any");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const { revisionId } = RestoreSchema.parse(await request.json());
    const updated = await restoreAdminNewsRevision(id, revisionId, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.news.restore");
  }
}
