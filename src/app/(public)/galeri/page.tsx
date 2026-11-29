import React from "react";
import Link from "next/link";
import { Images } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { listPublishedGalleryAlbums } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Galeri Kegiatan",
    description:
      "Album dokumentasi kegiatan SMP Negeri 2 Juwangi yang telah memiliki persetujuan publikasi.",
    path: "/galeri",
  });
}

export default async function GaleriPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; tahun?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const year = sp.tahun ? Number(sp.tahun) : undefined;

  const result = await listPublishedGalleryAlbums({
    category: sp.kategori || undefined,
    year: year && Number.isFinite(year) ? year : undefined,
    page,
    limit: 9,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Galeri" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Galeri Dokumentasi Kegiatan
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Album foto dan dokumentasi kegiatan resmi sekolah yang telah melalui
          pemeriksaan izin publikasi.
        </p>
      </div>

      <form
        method="get"
        action="/galeri"
        className="mb-6 grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-3"
      >
        <div>
          <label htmlFor="gal-kat" className="mb-1 block text-xs font-semibold text-ink-muted">
            Kategori
          </label>
          <input
            id="gal-kat"
            name="kategori"
            defaultValue={sp.kategori ?? ""}
            placeholder="Contoh: Upacara, Lomba"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="gal-tahun" className="mb-1 block text-xs font-semibold text-ink-muted">
            Tahun
          </label>
          <input
            id="gal-tahun"
            name="tahun"
            type="number"
            min={1997}
            max={2100}
            defaultValue={sp.tahun ?? ""}
            placeholder="Semua tahun"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="min-h-10 w-full rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Filter Album
          </button>
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState
          title="Belum Ada Album Galeri yang Ditayangkan"
          description="Dokumentasi kegiatan hanya dipublikasikan setelah pemeriksaan izin/persetujuan publikasi oleh pihak berwenang SMP Negeri 2 Juwangi."
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((album) => (
              <Link
                key={album.id}
                href={`/galeri/${album.slug}`}
                className="group overflow-hidden rounded-xl border border-border bg-white shadow-2xs transition-shadow hover:shadow-md"
              >
                <div className="aspect-4/3 bg-brand-50">
                  {album.coverMedia && album.coverMedia.visibility === "public" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/media/${album.coverMedia.id}`}
                      alt={album.coverMedia.altText}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-brand-500">
                      <Images className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="info">{album.category}</Badge>
                    <span className="text-xs font-semibold text-ink-muted">
                      {album.year}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-bold text-ink group-hover:text-brand-700">
                    {album.title}
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted">
                    {album._count.items} item
                    {album.eventDate ? ` • ${formatDateId(album.eventDate)}` : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            buildHref={(p) => {
              const q = new URLSearchParams();
              if (sp.kategori) q.set("kategori", sp.kategori);
              if (sp.tahun) q.set("tahun", sp.tahun);
              q.set("page", String(p));
              return `/galeri?${q.toString()}`;
            }}
          />
        </>
      )}
    </div>
  );
}
