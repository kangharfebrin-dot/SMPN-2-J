import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { ExtracurricularsManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminEkstrakurikulerPage() {
  await requireAdminPageSession("extracurriculars.manage");
  return <ExtracurricularsManager />;
}
