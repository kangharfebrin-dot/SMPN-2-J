import { NextResponse } from "next/server";
import {
  requireApiSession,
  verifyRequestOrigin,
  type AuthenticatedSession,
} from "@/lib/auth/session";
import type { PermissionKey } from "@/lib/auth/permissions";
import { errorResponse } from "@/lib/http/responses";

export async function guardAdminMutation(
  request: Request,
  permission: PermissionKey,
): Promise<
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; response: NextResponse }
> {
  if (!verifyRequestOrigin(request)) {
    return {
      ok: false,
      response: errorResponse("Permintaan ditolak: origin tidak valid.", 403),
    };
  }

  const auth = await requireApiSession(permission);
  if (!auth.ok) {
    return {
      ok: false,
      response: errorResponse(auth.error, auth.status),
    };
  }

  return { ok: true, session: auth.session };
}

export async function guardAdminRead(
  permission: PermissionKey,
): Promise<
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; response: NextResponse }
> {
  const auth = await requireApiSession(permission);
  if (!auth.ok) {
    return {
      ok: false,
      response: errorResponse(auth.error, auth.status),
    };
  }
  return { ok: true, session: auth.session };
}
