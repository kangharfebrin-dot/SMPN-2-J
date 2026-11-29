import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "OSIS",
    description: "Informasi OSIS SMP Negeri 2 Juwangi.",
    path: "/kesiswaan/osis",
  });
}

export default async function KesiswaanOsisPage() {
  const page = await getPublishedPageBySlug("kesiswaan-osis");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[{ label: "Kesiswaan", href: "/kesiswaan" }, { label: "OSIS" }]}
      />
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          OSIS SMP Negeri 2 Juwangi
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Struktur dan program kerja Organisasi Siswa Intra Sekolah yang disetujui sekolah.
        </p>
      </div>
      {page ? (
        <article
          className="prose-school rounded-xl border border-border bg-white p-6 sm:p-8"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      ) : (
        <EmptyState
          title="Informasi OSIS Menunggu Pembaruan"
          description="Kepengurusan periode berjalan dan program kerja OSIS akan ditampilkan setelah dilengkapi dan disetujui pengelola sekolah tanpa mencantumkan data pribadi siswa."
        />
      )}
    </div>
  );
}
