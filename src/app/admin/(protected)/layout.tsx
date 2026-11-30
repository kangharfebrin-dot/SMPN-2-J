import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { listUserNotifications } from "@/server/services/admin-system.service";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPageSession("dashboard.view");
  const notifications = await listUserNotifications(session.user.id, 15);

  return (
    <AdminShell
      user={session.user}
      notifications={notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        linkUrl: n.linkUrl,
        isRead: n.isRead,
        createdAt: n.createdAt.toISOString(),
      }))}
    >
      {children}
    </AdminShell>
  );
}
