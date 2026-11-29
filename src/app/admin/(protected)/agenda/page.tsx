import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { EventsManager } from "@/components/admin/EventsManager";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const session = await requireAdminPageSession("events.read");
  return <EventsManager permissions={session.user.permissions} />;
}
