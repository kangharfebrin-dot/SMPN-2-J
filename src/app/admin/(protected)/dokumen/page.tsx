import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { DocumentsManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminDokumenPage() {
  const session = await requireAdminPageSession("documents.read");
  return <DocumentsManager permissions={session.user.permissions} />;
}
