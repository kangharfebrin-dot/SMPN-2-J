import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Ketentuan Penggunaan",
    description:
      "Ketentuan penggunaan website resmi SMP Negeri 2 Juwangi.",
    path: "/ketentuan-penggunaan",
  });
}

export default async function KetentuanPenggunaanPage() {
  const page = await getPublishedPageBySlug("ketentuan-penggunaan");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Ketentuan Penggunaan" }]} />
      <h1 className="mb-6 text-3xl font-bold text-ink sm:text-4xl">
        Ketentuan Penggunaan
      </h1>
      {page ? (
        <article
          className="prose-school rounded-2xl border border-border bg-white p-6 sm:p-10"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      ) : (
        <EmptyState
          title="Ketentuan Penggunaan Belum Diterbitkan"
          description="Halaman ketentuan penggunaan sedang ditinjau oleh pihak SMP Negeri 2 Juwangi."
        />
      )}
    </div>
  );
}
