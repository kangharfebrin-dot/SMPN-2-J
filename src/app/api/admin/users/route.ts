import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { CreateUserSchema } from "@/lib/validation/schemas";
import { createAdminUser, listAdminUsers } from "@/server/services/admin-users.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("users.read");
    if (!guard.ok) return guard.response;

    const result = await listAdminUsers();
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.users.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "users.manage");
    if (!guard.ok) return guard.response;

    const parsed = CreateUserSchema.parse(await request.json());
    const created = await createAdminUser(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.users.create");
  }
}
