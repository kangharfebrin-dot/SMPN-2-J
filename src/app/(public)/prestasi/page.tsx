import React from "react";
import { Award } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { listPublishedAchievements } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Prestasi Siswa & Sekolah",
    description:
      "Daftar prestasi akademik dan non-akademik SMP Negeri 2 Juwangi yang telah diverifikasi.",
    path: "/prestasi",
  });
}

export default async function PrestasiPage({
  searchParams,
}: {
  searchParams: Promise<{
    kategori?: string;
    tahun?: string;
    tingkat?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const year = sp.tahun ? Number(sp.tahun) : undefined;

  const result = await listPublishedAchievements({
    category: sp.kategori || undefined,
    year: year && Number.isFinite(year) ? year : undefined,
    level: sp.tingkat || undefined,
    page,
    limit: 12,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Prestasi" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Prestasi Siswa dan Sekolah
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Catatan pencapaian yang memiliki bukti atau konfirmasi resmi dari
          SMP Negeri 2 Juwangi.
        </p>
      </div>

      {/* Filter Bar */}
      <form
        method="get"
        action="/prestasi"
        className="mb-6 grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-4"
      >
        <div>
          <label htmlFor="filter-kategori" className="mb-1 block text-xs font-semibold text-ink-muted">
            Kategori
          </label>
          <input
            id="filter-kategori"
            name="kategori"
            defaultValue={sp.kategori ?? ""}
            placeholder="Contoh: Akademik, Olahraga"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="filter-tahun" className="mb-1 block text-xs font-semibold text-ink-muted">
            Tahun
          </label>
          <input
            id="filter-tahun"
            name="tahun"
            type="number"
            min={1997}
            max={2100}
            defaultValue={sp.tahun ?? ""}
            placeholder="Semua tahun"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="filter-tingkat" className="mb-1 block text-xs font-semibold text-ink-muted">
            Tingkat Perlombaan
          </label>
          <select
            id="filter-tingkat"
            name="tingkat"
            defaultValue={sp.tingkat ?? ""}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">Semua tingkat</option>
            <option value="sekolah">Sekolah</option>
            <option value="kecamatan">Kecamatan</option>
            <option value="kabupaten">Kabupaten</option>
            <option value="provinsi">Provinsi</option>
            <option value="nasional">Nasional</option>
            <option value="internasional">Internasional</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="min-h-10 flex-1 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Terapkan Filter
          </button>
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState
          title="Belum Ada Data Prestasi yang Ditampilkan"
          description="Prestasi peserta didik dan sekolah hanya dipublikasikan setelah memiliki dokumentasi atau konfirmasi resmi dari pihak sekolah."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {result.items.map((ach) => (
              <article
                key={ach.id}
                className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
              >
                {ach.media && ach.media.visibility === "public" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/media/${ach.media.id}`}
                    alt={ach.media.altText}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                  />
                )}
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <Badge tone="accent">{ach.level.toUpperCase()}</Badge>
                      <Badge tone="info">{ach.category}</Badge>
                    </div>
                    <span className="text-xs font-semibold text-ink-muted">
                      Tahun {ach.year}
                    </span>
                  </div>
                  <h2 className="mt-3 flex items-start gap-2 text-lg font-bold text-ink">
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                    <span>{ach.title}</span>
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-brand-700">
                    {ach.awardResult}
                    {ach.recipientDisplay ? ` — ${ach.recipientDisplay}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-ink-muted">{ach.description}</p>
                </div>
              </article>
            ))}
          </div>
          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            buildHref={(p) => {
              const q = new URLSearchParams();
              if (sp.kategori) q.set("kategori", sp.kategori);
              if (sp.tahun) q.set("tahun", sp.tahun);
              if (sp.tingkat) q.set("tingkat", sp.tingkat);
              q.set("page", String(p));
              return `/prestasi?${q.toString()}`;
            }}
          />
        </>
      )}
    </div>
  );
}
