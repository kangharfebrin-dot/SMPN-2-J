import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { SettingsManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdminPageSession("settings.manage");
  return (
    <SettingsManager
      canBackup={session.user.permissions.includes("backups.manage")}
    />
  );
}
