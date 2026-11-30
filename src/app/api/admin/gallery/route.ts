import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { GalleryAlbumPayloadSchema } from "@/lib/validation/schemas";
import { createAdminGallery, listAdminGallery } from "@/server/services/admin-gallery.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("gallery.read");
    if (!guard.ok) return guard.response;

    const items = await listAdminGallery();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.gallery.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "gallery.upload");
    if (!guard.ok) return guard.response;

    const parsed = GalleryAlbumPayloadSchema.parse(await request.json());
    const created = await createAdminGallery(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.gallery.create");
  }
}
