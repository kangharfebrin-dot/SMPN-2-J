import { NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { listAdminMedia, uploadAdminMedia } from "@/server/services/admin-media.service";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("media.read");
    if (!guard.ok) return guard.response;

    const result = await listAdminMedia(request.nextUrl.searchParams);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.media.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "media.upload");
    if (!guard.ok) return guard.response;

    const formData = await request.formData();
    const result = await uploadAdminMedia(formData, guard.session);
    return okResponse(result, 201);
  } catch (err) {
    return handleApiError(err, "admin.media.upload");
  }
}
