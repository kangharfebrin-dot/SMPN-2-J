import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { RolesManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  await requireAdminPageSession("roles.manage");
  return <RolesManager />;
}
