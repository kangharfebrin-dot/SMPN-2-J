import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Pernyataan Aksesibilitas",
    description:
      "Informasi komitmen aksesibilitas website resmi SMP Negeri 2 Juwangi.",
    path: "/aksesibilitas",
  });
}

export default async function AksesibilitasPage() {
  const page = await getPublishedPageBySlug("aksesibilitas");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Aksesibilitas" }]} />
      <h1 className="mb-6 text-3xl font-bold text-ink sm:text-4xl">
        Pernyataan Aksesibilitas
      </h1>
      {page ? (
        <article
          className="prose-school rounded-2xl border border-border bg-white p-6 sm:p-10"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      ) : (
        <EmptyState
          title="Pernyataan Aksesibilitas Belum Diterbitkan"
          description="Halaman aksesibilitas sedang ditinjau oleh pihak SMP Negeri 2 Juwangi."
        />
      )}
    </div>
  );
}
