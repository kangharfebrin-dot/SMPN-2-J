import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { DocumentPayloadSchema } from "@/lib/validation/schemas";
import {
  createAdminDocument,
  listAdminDocuments,
} from "@/server/services/admin-documents.service";

export async function GET() {
  try {
    const guard = await guardAdminRead("documents.read");
    if (!guard.ok) return guard.response;

    const items = await listAdminDocuments();
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.documents.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "documents.manage");
    if (!guard.ok) return guard.response;

    const parsed = DocumentPayloadSchema.parse(await request.json());
    const created = await createAdminDocument(parsed, guard.session);
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.documents.create");
  }
}
