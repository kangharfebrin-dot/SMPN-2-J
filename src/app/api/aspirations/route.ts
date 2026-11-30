import { getRequestClientIpHash, verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { AspirationCreateSchema } from "@/lib/validation/schemas";
import { submitPublicAspiration } from "@/server/services/public-content.service";

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak.", 403);
    }

    const body = await request.json();
    const parsed = AspirationCreateSchema.parse(body);
    const ipHash = await getRequestClientIpHash();

    const result = await submitPublicAspiration({
      senderName: parsed.senderName,
      senderRole: parsed.senderRole,
      senderContact: parsed.senderContact,
      category: parsed.category,
      subject: parsed.subject,
      message: parsed.message,
      website: parsed.website,
      ipHash,
    });

    return okResponse(result, 201);
  } catch (err) {
    return handleApiError(err, "public.aspirations");
  }
}
