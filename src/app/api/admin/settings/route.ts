import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { SchoolProfileSchema } from "@/lib/content/canonical-school";
import {
  getAdminSettings,
  updateAdminSettings,
} from "@/server/services/admin-system.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("settings.manage");
    if (!guard.ok) return guard.response;

    const profile = await getAdminSettings();
    return okResponse(profile);
  } catch (err) {
    return handleApiError(err, "admin.settings.get");
  }
}

export async function PUT(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "settings.manage");
    if (!guard.ok) return guard.response;

    const payload = SchoolProfileSchema.parse(await request.json());
    const saved = await updateAdminSettings(payload, guard.session);
    return okResponse(saved);
  } catch (err) {
    return handleApiError(err, "admin.settings.update");
  }
}
