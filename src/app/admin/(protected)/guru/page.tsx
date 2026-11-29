import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { GuruManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminGuruPage() {
  await requireAdminPageSession("teachers.manage");
  return <GuruManager />;
}
