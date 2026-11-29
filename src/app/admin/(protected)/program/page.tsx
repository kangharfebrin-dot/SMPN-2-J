import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { ProgramsManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminProgramPage() {
  await requireAdminPageSession("programs.manage");
  return <ProgramsManager />;
}
