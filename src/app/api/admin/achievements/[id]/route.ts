import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { AchievementPayloadSchema } from "@/lib/validation/schemas";
import {
  deleteAdminAchievement,
  updateAdminAchievement,
} from "@/server/services/admin-school-entities.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "achievements.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = AchievementPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminAchievement(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.achievements.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "achievements.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminAchievement(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.achievements.delete");
  }
}
