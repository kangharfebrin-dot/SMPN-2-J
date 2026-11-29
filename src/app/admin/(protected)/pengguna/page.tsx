import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { UsersManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await requireAdminPageSession("users.read");
  return (
    <UsersManager
      currentUserRole={session.user.roleKey}
      permissions={session.user.permissions}
    />
  );
}
