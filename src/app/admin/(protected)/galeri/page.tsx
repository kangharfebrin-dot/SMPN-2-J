import React from "react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { GalleryManager } from "@/components/admin/SchoolEntitiesManagers";

export const dynamic = "force-dynamic";

export default async function AdminGaleriPage() {
  const session = await requireAdminPageSession("gallery.read");
  return <GalleryManager permissions={session.user.permissions} />;
}
