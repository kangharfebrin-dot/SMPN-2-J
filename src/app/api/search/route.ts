import { NextRequest } from "next/server";
import { searchPublicContent } from "@/server/services/public-data-service";
import { handleApiError, okResponse } from "@/lib/http/responses";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") || "";
    const results = await searchPublicContent(q);
    return okResponse(results);
  } catch (err) {
    return handleApiError(err, "public.search");
  }
}
