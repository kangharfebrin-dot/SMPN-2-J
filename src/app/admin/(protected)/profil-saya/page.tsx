import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { MyProfileManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminMyProfilePage() {
  const session = await requireAdminPageSession("dashboard.view");
  return (
    <MyProfileManager
      email={session.user.email}
      roleName={session.user.roleName}
    />
  );
}
