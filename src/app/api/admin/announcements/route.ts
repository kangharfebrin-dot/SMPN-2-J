import { NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { AnnouncementPayloadSchema } from "@/lib/validation/schemas";
import {
  createAdminAnnouncement,
  listAdminAnnouncements,
} from "@/server/services/admin-announcements.service";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("announcements.read");
    if (!guard.ok) return guard.response;

    const result = await listAdminAnnouncements(request.nextUrl.searchParams);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.announcements.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "announcements.create");
    if (!guard.ok) return guard.response;

    const parsed = AnnouncementPayloadSchema.parse(await request.json());
    const created = await createAdminAnnouncement(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.announcements.create");
  }
}
