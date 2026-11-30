import { z } from "zod";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { deleteAdminMedia, updateAdminMedia } from "@/server/services/admin-media.service";

const UpdateMediaSchema = z.object({
  altText: z.string().trim().min(2).max(240).optional(),
  caption: z.string().trim().max(300).nullable().optional(),
  category: z.string().trim().min(2).max(60).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  consentVerified: z.boolean().optional(),
  consentNote: z.string().trim().max(300).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "media.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const data = UpdateMediaSchema.parse(await request.json());
    const updated = await updateAdminMedia(id, data, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.media.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "media.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminMedia(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.media.delete");
  }
}
