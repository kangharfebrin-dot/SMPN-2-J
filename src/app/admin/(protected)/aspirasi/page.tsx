import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { AspirationsManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminAspirasiPage() {
  const session = await requireAdminPageSession("aspirations.read");
  return <AspirationsManager permissions={session.user.permissions} />;
}
