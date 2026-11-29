import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { SchoolProfileSchema } from "@/lib/content/canonical-school";
import { getSchoolProfile, saveSchoolProfile } from "@/lib/content/school-service";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("settings.manage");
    if (!guard.ok) return guard.response;

    const profile = await getSchoolProfile();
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
    const saved = await saveSchoolProfile(payload, guard.session.user.id);

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "settings.school_profile_updated",
      entityType: "site_setting",
      summary: "Memperbarui konfigurasi profil dan pengaturan resmi website sekolah.",
    });

    return okResponse(saved);
  } catch (err) {
    return handleApiError(err, "admin.settings.update");
  }
}
