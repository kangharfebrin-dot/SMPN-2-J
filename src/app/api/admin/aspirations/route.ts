import { NextRequest } from "next/server";
import { guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { listAdminAspirations } from "@/server/services/admin-system.service";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("aspirations.read");
    if (!guard.ok) return guard.response;

    const result = await listAdminAspirations(request.nextUrl.searchParams);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err, "admin.aspirations.list");
  }
}
