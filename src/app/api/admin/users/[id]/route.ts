import { z } from "zod";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { UpdateUserSchema } from "@/lib/validation/schemas";
import { updateAdminUser } from "@/server/services/admin-users.service";

const ExtendedUserActionSchema = UpdateUserSchema.extend({
  generateResetToken: z.boolean().optional(),
  unlockAccount: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "users.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = ExtendedUserActionSchema.parse(await request.json());
    const result = await updateAdminUser(id, parsed, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.users.update");
  }
}
