import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { AuditLogsManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogPage() {
  await requireAdminPageSession("audit.read");
  return <AuditLogsManager />;
}
