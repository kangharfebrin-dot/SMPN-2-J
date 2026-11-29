import React from "react";
import { Download, FileText, Search } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { listPublicDocuments } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId } from "@/lib/utils/date";
import { formatBytes } from "@/lib/utils/slug";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Pusat Unduhan",
    description:
      "Dokumen resmi publik SMP Negeri 2 Juwangi yang dapat diunduh masyarakat, siswa, dan orang tua.",
    path: "/unduhan",
  });
}

export default async function UnduhanPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);

  const result = await listPublicDocuments({
    category: sp.kategori || undefined,
    search: sp.q || undefined,
    page,
    limit: 15,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Pusat Unduhan" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Pusat Unduhan Dokumen Publik
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Dokumen informasi publik resmi SMP Negeri 2 Juwangi. Dokumen internal
          sekolah tidak tersedia pada area publik.
        </p>
      </div>

      <form
        method="get"
        action="/unduhan"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row"
      >
        <div className="relative flex-1">
          <label htmlFor="doc-q" className="sr-only">
            Cari dokumen
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="doc-q"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Cari judul dokumen..."
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-ink"
          />
        </div>
        <button
          type="submit"
          className="min-h-10 rounded-lg bg-brand-700 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Cari Dokumen
        </button>
      </form>

      {result.items.length === 0 ? (
        <EmptyState
          title="Belum Ada Dokumen Publik yang Tersedia"
          description="Dokumen publik seperti edaran resmi, kalender akademik, atau panduan PPDB akan muncul di sini setelah disetujui dan diterbitkan oleh pengelola sekolah."
        />
      ) : (
        <>
          <div className="space-y-3">
            {result.items.map((doc) => {
              const ext = doc.media.originalName.split(".").pop()?.toUpperCase() || "FILE";
              return (
                <article
                  key={doc.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="info">{doc.category}</Badge>
                        <Badge tone="neutral">{ext}</Badge>
                        <span className="text-xs text-ink-muted">
                          {formatBytes(doc.media.sizeBytes)}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-base font-bold text-ink">
                        {doc.title}
                      </h2>
                      {doc.description && (
                        <p className="mt-1 text-sm text-ink-muted">
                          {doc.description}
                        </p>
                      )}
                      <p className="mt-1.5 text-xs text-ink-muted">
                        Diperbarui: {formatDateId(doc.updatedAt)} • Diunduh{" "}
                        {doc.downloadCount} kali
                      </p>
                    </div>
                  </div>
                  <a
                    href={`/api/documents/${doc.id}/download`}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Unduh</span>
                  </a>
                </article>
              );
            })}
          </div>
          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            buildHref={(p) =>
              `/unduhan?page=${p}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}`
            }
          />
        </>
      )}
    </div>
  );
}
