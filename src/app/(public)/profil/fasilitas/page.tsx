import React from "react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Sarana dan Prasarana",
    description: "Informasi fasilitas pembelajaran dan pendukung di SMP Negeri 2 Juwangi.",
    path: "/profil/fasilitas",
  });
}

export default async function ProfilFasilitasPage() {
  const page = await getPublishedPageBySlug("profil-fasilitas");

  return (
    <ProfileSubpageShell
      title="Sarana dan Prasarana"
      description="Daftar fasilitas pembelajaran dan sarana pendukung di SMP Negeri 2 Juwangi."
      currentHref="/profil/fasilitas"
    >
      {page ? (
        <article
          className="prose-school rounded-xl border border-border bg-white p-6 sm:p-8"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      ) : (
        <EmptyState
          title="Data Sarana dan Prasarana Belum Diterbitkan"
          description="Daftar ruang belajar, laboratorium, perpustakaan, serta fasilitas sekolah akan ditampilkan setelah diverifikasi dan diterbitkan melalui CMS sekolah."
        />
      )}
    </ProfileSubpageShell>
  );
}
