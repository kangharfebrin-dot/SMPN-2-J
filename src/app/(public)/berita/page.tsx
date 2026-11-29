import React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { NewsCard } from "@/components/content/ContentCards";
import { listPublishedNews } from "@/server/services/news-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Berita Sekolah",
    description:
      "Berita, kegiatan, dan publikasi resmi SMP Negeri 2 Juwangi.",
    path: "/berita",
  });
}

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);

  const result = await listPublishedNews({
    page,
    limit: 9,
    categorySlug: sp.kategori || undefined,
    search: sp.q || undefined,
  });

  const featured = result.featured;
  const gridItems = featured
    ? result.items.filter((i) => i.id !== featured.id)
    : result.items;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Berita" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Berita & Informasi Sekolah
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Publikasi berita kegiatan dan informasi resmi SMP Negeri 2 Juwangi yang
          telah melewati verifikasi editorial.
        </p>
      </div>

      {/* Search & Categories */}
      <div className="mb-8 space-y-4">
        <form
          method="get"
          action="/berita"
          className="flex flex-col gap-3 sm:flex-row"
        >
          {sp.kategori && (
            <input type="hidden" name="kategori" value={sp.kategori} />
          )}
          <div className="relative flex-1">
            <label htmlFor="news-search" className="sr-only">
              Cari berita sekolah
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="news-search"
              name="q"
              type="search"
              defaultValue={sp.q ?? ""}
              placeholder="Cari judul atau ringkasan berita..."
              className="w-full rounded-lg border border-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:border-brand-700 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Cari Berita
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <Link
            href={sp.q ? `/berita?q=${encodeURIComponent(sp.q)}` : "/berita"}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
              !sp.kategori
                ? "bg-brand-700 text-white"
                : "border border-border bg-white text-ink hover:bg-brand-50"
            }`}
          >
            Semua Kategori
          </Link>
          {result.categories.map((cat) => {
            const q = new URLSearchParams();
            q.set("kategori", cat.slug);
            if (sp.q) q.set("q", sp.q);
            return (
              <Link
                key={cat.id}
                href={`/berita?${q.toString()}`}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
                  sp.kategori === cat.slug
                    ? "bg-brand-700 text-white"
                    : "border border-border bg-white text-ink hover:bg-brand-50"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Featured Article */}
      {featured && (
        <article className="mb-10 grid overflow-hidden rounded-2xl border border-border bg-white shadow-xs md:grid-cols-12">
          {featured.coverMedia && featured.coverMedia.visibility === "public" && (
            <div className="md:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/media/${featured.coverMedia.id}`}
                alt={featured.coverMedia.altText}
                className="h-full max-h-80 w-full object-cover"
              />
            </div>
          )}
          <div
            className={`flex flex-col justify-center p-6 sm:p-8 ${
              featured.coverMedia && featured.coverMedia.visibility === "public"
                ? "md:col-span-7"
                : "md:col-span-12"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">Berita Utama</Badge>
              <Badge tone="info">{featured.category.name}</Badge>
              {featured.publishedAt && (
                <span className="text-xs text-ink-muted">
                  {formatDateId(featured.publishedAt)}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-2xl font-bold text-ink">
              <Link
                href={`/berita/${featured.slug}`}
                className="hover:text-brand-700 hover:underline"
              >
                {featured.title}
              </Link>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
              {featured.excerpt}
            </p>
            <div className="mt-5">
              <Link
                href={`/berita/${featured.slug}`}
                className="inline-flex rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
              >
                Baca Berita Utama
              </Link>
            </div>
          </div>
        </article>
      )}

      {result.items.length === 0 ? (
        <EmptyState
          title="Belum Ada Berita Diterbitkan"
          description={
            sp.q || sp.kategori
              ? "Tidak ditemukan berita yang sesuai dengan kata kunci atau kategori yang dipilih."
              : "Berita kegiatan resmi sekolah akan tampil di halaman ini setelah disusun dan disetujui melalui alur editorial CMS."
          }
          actionLabel={sp.q || sp.kategori ? "Reset Pencarian" : undefined}
          actionHref={sp.q || sp.kategori ? "/berita" : undefined}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gridItems.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            buildHref={(p) => {
              const q = new URLSearchParams();
              if (sp.kategori) q.set("kategori", sp.kategori);
              if (sp.q) q.set("q", sp.q);
              q.set("page", String(p));
              return `/berita?${q.toString()}`;
            }}
          />
        </>
      )}
    </div>
  );
}
