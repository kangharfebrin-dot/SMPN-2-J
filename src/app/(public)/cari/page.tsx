import React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { searchPublicContent } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Pencarian Informasi",
    description:
      "Cari berita, pengumuman, agenda, program, dokumen publik, dan FAQ di website resmi SMP Negeri 2 Juwangi.",
    path: "/cari",
  });
}

export default async function CariPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const results = query ? await searchPublicContent(query) : null;

  const totalMatches = results
    ? results.news.length +
      results.announcements.length +
      results.events.length +
      results.programs.length +
      results.documents.length +
      results.faqs.length +
      results.pages.length
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Pencarian" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Pencarian Informasi Sekolah
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Temukan berita, pengumuman aktif, agenda, program, dokumen publik,
          atau halaman informasi sekolah.
        </p>
      </div>

      <form method="get" action="/cari" className="mb-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="global-search-input" className="sr-only">
            Kata kunci pencarian
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="global-search-input"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Ketik kata kunci (contoh: PPDB, identitas, pengumuman)..."
            className="w-full rounded-lg border border-border bg-white py-3 pl-10 pr-4 text-sm text-ink focus:border-brand-700 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Cari
        </button>
      </form>

      {!query ? (
        <EmptyState
          title="Masukkan Kata Kunci Pencarian"
          description="Gunakan kotak pencarian di atas untuk mencari informasi terbit di website SMP Negeri 2 Juwangi."
        />
      ) : totalMatches === 0 ? (
        <EmptyState
          title={`Tidak Ada Hasil untuk "${query}"`}
          description="Coba gunakan kata kunci yang lebih singkat atau telusuri menu utama di atas."
        />
      ) : (
        <div className="space-y-8">
          <p className="text-sm text-ink-muted">
            Ditemukan <strong>{totalMatches}</strong> hasil untuk{" "}
            <strong>“{query}”</strong>.
          </p>

          {results && results.news.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-ink">Berita</h2>
              <div className="space-y-2.5">
                {results.news.map((n) => (
                  <Link
                    key={n.id}
                    href={`/berita/${n.slug}`}
                    className="block rounded-xl border border-border bg-white p-4 hover:border-brand-500"
                  >
                    <p className="font-semibold text-brand-700">{n.title}</p>
                    <p className="mt-1 text-sm text-ink-muted">{n.excerpt}</p>
                    {n.publishedAt && (
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatDateId(n.publishedAt)}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results && results.announcements.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-ink">Pengumuman Aktif</h2>
              <div className="space-y-2.5">
                {results.announcements.map((a) => (
                  <Link
                    key={a.id}
                    href={`/pengumuman/${a.slug}`}
                    className="block rounded-xl border border-border bg-white p-4 hover:border-brand-500"
                  >
                    <p className="font-semibold text-brand-700">{a.title}</p>
                    <p className="mt-1 text-sm text-ink-muted">{a.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results && results.documents.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-ink">Dokumen Publik</h2>
              <div className="space-y-2.5">
                {results.documents.map((d) => (
                  <Link
                    key={d.id}
                    href={`/unduhan?q=${encodeURIComponent(d.title)}`}
                    className="block rounded-xl border border-border bg-white p-4 hover:border-brand-500"
                  >
                    <p className="font-semibold text-brand-700">{d.title}</p>
                    {d.description && (
                      <p className="mt-1 text-sm text-ink-muted">{d.description}</p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results && results.pages.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-ink">Halaman Informasi</h2>
              <div className="space-y-2.5">
                {results.pages.map((p) => {
                  const mappedPath =
                    p.slug === "profil-identitas"
                      ? "/profil/identitas"
                      : p.slug.startsWith("profil-")
                        ? `/profil/${p.slug.replace("profil-", "")}`
                        : `/${p.slug}`;
                  return (
                    <Link
                      key={p.id}
                      href={mappedPath}
                      className="block rounded-xl border border-border bg-white p-4 hover:border-brand-500"
                    >
                      <p className="font-semibold text-brand-700">{p.title}</p>
                      {p.summary && (
                        <p className="mt-1 text-sm text-ink-muted">{p.summary}</p>
                      )}
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
