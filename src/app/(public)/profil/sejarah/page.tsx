import React from "react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Sejarah Sekolah",
    description: "Riwayat pendirian dan perjalanan SMP Negeri 2 Juwangi.",
    path: "/profil/sejarah",
  });
}

export default async function ProfilSejarahPage() {
  const page = await getPublishedPageBySlug("profil-sejarah");

  return (
    <ProfileSubpageShell
      title="Sejarah Sekolah"
      description="Catatan resmi pendirian dan perkembangan SMP Negeri 2 Juwangi."
      currentHref="/profil/sejarah"
    >
      {page ? (
        <article
          className="prose-school rounded-xl border border-border bg-white p-6 sm:p-8"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      ) : (
        <EmptyState
          title="Narasi Sejarah Sedang Menunggu Pengesahan"
          description="Menurut referensi resmi Kemendikdasmen, SMP Negeri 2 Juwangi berdiri sejak 1 Juli 1997. Narasi sejarah lengkap akan ditampilkan setelah dilengkapi dan diterbitkan oleh pengelola resmi sekolah."
          actionLabel="Lihat Identitas Terverifikasi"
          actionHref="/profil/identitas"
        />
      )}
    </ProfileSubpageShell>
  );
}
