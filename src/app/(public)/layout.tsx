import React from "react";
import { getSchoolProfile } from "@/lib/content/school-service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getSchoolProfile();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader profile={profile} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter profile={profile} />
    </div>
  );
}
