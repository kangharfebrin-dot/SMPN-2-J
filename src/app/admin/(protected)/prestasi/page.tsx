import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { AchievementsManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminPrestasiPage() {
  await requireAdminPageSession("achievements.manage");
  return <AchievementsManager />;
}
