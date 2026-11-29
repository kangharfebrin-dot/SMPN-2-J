import React from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { listPublishedPrograms } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Program Sekolah",
    description:
      "Program pendidikan dan kegiatan resmi terverifikasi di SMP Negeri 2 Juwangi.",
    path: "/program",
  });
}

export default async function ProgramPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;
  const allPrograms = await listPublishedPrograms();
  const categories = Array.from(new Set(allPrograms.map((p) => p.category)));
  const items = kategori
    ? allPrograms.filter((p) => p.category === kategori)
    : allPrograms;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Program Sekolah" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Program Sekolah
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Daftar program pendidikan, pembiasaan karakter, dan kegiatan resmi yang
          telah diverifikasi oleh SMP Negeri 2 Juwangi.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Link
            href="/program"
            className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
              !kategori
                ? "bg-brand-700 text-white"
                : "border border-border bg-white text-ink hover:bg-brand-50"
            }`}
          >
            Semua
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/program?kategori=${encodeURIComponent(cat)}`}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                kategori === cat
                  ? "bg-brand-700 text-white"
                  : "border border-border bg-white text-ink hover:bg-brand-50"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="Belum Ada Program Terpublikasi"
          description="Daftar program pendidikan dan kegiatan unggulan sekolah akan tampil di halaman ini setelah diverifikasi dan disetujui pengelola CMS."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((prog) => (
            <article
              key={prog.id}
              className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
            >
              {prog.coverMedia && prog.coverMedia.visibility === "public" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${prog.coverMedia.id}`}
                  alt={prog.coverMedia.altText}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{prog.category}</Badge>
                  {prog.isFeatured && <Badge tone="accent">Unggulan</Badge>}
                </div>
                <h2 className="mt-3 text-xl font-bold text-ink">{prog.name}</h2>
                <p className="mt-2 text-sm font-medium text-ink-muted">
                  {prog.summary}
                </p>
                <div
                  className="prose-school mt-4 text-sm"
                  dangerouslySetInnerHTML={{ __html: prog.descriptionHtml }}
                />
                {prog.scheduleInfo && (
                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    <span>{prog.scheduleInfo}</span>
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
