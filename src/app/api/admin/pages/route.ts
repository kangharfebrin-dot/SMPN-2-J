import { NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { PagePayloadSchema } from "@/lib/validation/schemas";
import { createAdminPage, listAdminPages } from "@/server/services/admin-pages.service";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("pages.read");
    if (!guard.ok) return guard.response;

    const search = request.nextUrl.searchParams.get("search")?.trim();
    const items = await listAdminPages(search);
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.pages.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "pages.create");
    if (!guard.ok) return guard.response;

    const parsed = PagePayloadSchema.parse(await request.json());
    const created = await createAdminPage(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.pages.create");
  }
}
