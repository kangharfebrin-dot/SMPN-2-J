import { NextResponse } from "next/server";
import { guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError } from "@/lib/http/responses";
import { exportCmsBackupSnapshot } from "@/server/services/admin-system.service";

/**
 * Exports sanitized non-secret CMS snapshot JSON for Super Admin review/backup.
 * Excludes password hashes, session tokens, and password reset tokens.
 */
export async function GET() {
  try {
    const guard = await guardAdminRead("backups.manage");
    if (!guard.ok) return guard.response;

    const snapshot = await exportCmsBackupSnapshot(guard.session);

    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="smpn2j-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err, "admin.backup.export");
  }
}
