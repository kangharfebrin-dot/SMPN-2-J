import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { PagesManager } from "@/components/admin/PagesManager";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const session = await requireAdminPageSession("pages.read");
  return <PagesManager permissions={session.user.permissions} />;
}
