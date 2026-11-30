import { NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { EventPayloadSchema } from "@/lib/validation/schemas";
import { createAdminEvent, listAdminEvents } from "@/server/services/admin-events.service";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("events.read");
    if (!guard.ok) return guard.response;

    const result = await listAdminEvents(request.nextUrl.searchParams);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.events.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "events.create");
    if (!guard.ok) return guard.response;

    const parsed = EventPayloadSchema.parse(await request.json());
    const created = await createAdminEvent(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.events.create");
  }
}
