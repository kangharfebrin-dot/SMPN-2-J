import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { BeritaManager } from "@/components/admin/BeritaManager";

export const dynamic = "force-dynamic";

export default async function AdminBeritaPage() {
  const session = await requireAdminPageSession("news.read");
  return (
    <BeritaManager
      userId={session.user.id}
      permissions={session.user.permissions}
    />
  );
}
