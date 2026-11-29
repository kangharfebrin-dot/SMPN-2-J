import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { PpdbManager } from "@/components/admin/SystemManagers";

export const dynamic = "force-dynamic";

export default async function AdminPpdbPage() {
  await requireAdminPageSession("ppdb.manage");
  return <PpdbManager />;
}
