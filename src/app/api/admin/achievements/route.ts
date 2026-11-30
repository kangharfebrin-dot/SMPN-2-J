import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { AchievementPayloadSchema } from "@/lib/validation/schemas";
import {
  createAdminAchievement,
  listAdminAchievements,
} from "@/server/services/admin-school-entities.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("achievements.manage");
    if (!guard.ok) return guard.response;

    const items = await listAdminAchievements();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.achievements.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "achievements.manage");
    if (!guard.ok) return guard.response;

    const parsed = AchievementPayloadSchema.parse(await request.json());
    const created = await createAdminAchievement(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.achievements.create");
  }
}
