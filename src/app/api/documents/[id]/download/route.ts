import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { handleApiError } from "@/lib/http/responses";
import { getDocumentFileForDownload } from "@/server/services/public-content.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const session = await getCurrentSession();
    const file = await getDocumentFileForDownload(id, session);

    return new NextResponse(file.bytes, {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(file.bytes.length),
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": file.contentDisposition,
        "Cache-Control": file.cacheControl,
      },
    });
  } catch (err) {
    return handleApiError(err, "public.documents.download");
  }
}
