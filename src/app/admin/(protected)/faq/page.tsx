import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { FaqManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminFaqPage() {
  await requireAdminPageSession("faq.manage");
  return <FaqManager />;
}
