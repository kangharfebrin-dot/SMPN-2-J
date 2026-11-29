import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { AnnouncementsManager } from "@/components/admin/AnnouncementsManager";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const session = await requireAdminPageSession("announcements.read");
  return (
    <AnnouncementsManager
      userId={session.user.id}
      permissions={session.user.permissions}
    />
  );
}
