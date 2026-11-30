import { NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { NewsPayloadSchema } from "@/lib/validation/schemas";
import { createAdminNews, listAdminNews } from "@/server/services/admin-news.service";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const result = await listAdminNews(request.nextUrl.searchParams);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.news.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "news.create");
    if (!guard.ok) return guard.response;

    const parsed = NewsPayloadSchema.parse(await request.json());
    const created = await createAdminNews(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.news.create");
  }
}
