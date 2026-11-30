import { z } from "zod";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import {
  listAdminRoles,
  updateAdminRolePermissions,
} from "@/server/services/admin-users.service";

const UpdateRolePermsSchema = z.object({
  roleId: z.string().uuid(),
  permissionKeys: z.array(z.string().min(1)),
});

export async function GET() {
  try {
    const guard = await guardAdminRead("roles.manage");
    if (!guard.ok) return guard.response;

    const result = await listAdminRoles();
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.roles.list");
  }
}

export async function PUT(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "roles.manage");
    if (!guard.ok) return guard.response;

    const { roleId, permissionKeys } = UpdateRolePermsSchema.parse(await request.json());
    const result = await updateAdminRolePermissions(
      roleId,
      permissionKeys,
      guard.session,
    );
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.roles.update");
  }
}
