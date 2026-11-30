import { guardAdminMutation } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { GalleryAlbumPayloadSchema } from "@/lib/validation/schemas";
import { deleteAdminGallery, updateAdminGallery } from "@/server/services/admin-gallery.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "gallery.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const parsed = GalleryAlbumPayloadSchema.partial().parse(await request.json());
    const updated = await updateAdminGallery(id, parsed, guard.session);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.gallery.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "gallery.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const result = await deleteAdminGallery(id, guard.session);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.gallery.delete");
  }
}
