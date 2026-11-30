import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { TeacherPayloadSchema } from "@/lib/validation/schemas";
import {
  createAdminTeacher,
  listAdminTeachers,
} from "@/server/services/admin-school-entities.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("teachers.manage");
    if (!guard.ok) return guard.response;

    const items = await listAdminTeachers();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.teachers.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "teachers.manage");
    if (!guard.ok) return guard.response;

    const parsed = TeacherPayloadSchema.parse(await request.json());
    const created = await createAdminTeacher(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.teachers.create");
  }
}
