import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { MediaManager } from "@/components/admin/MediaManager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await requireAdminPageSession("media.read");
  return <MediaManager permissions={session.user.permissions} />;
}
