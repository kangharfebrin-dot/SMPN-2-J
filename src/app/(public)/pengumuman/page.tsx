import React from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { AnnouncementCard } from "@/components/content/ContentCards";
import { listActiveAnnouncements } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Pengumuman Sekolah",
    description:
      "Pengumuman resmi aktif SMP Negeri 2 Juwangi beserta masa berlakunya.",
    path: "/pengumuman",
  });
}

export default async function PengumumanPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; arsip?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const includeExpired = sp.arsip === "1";

  const result = await listActiveAnnouncements({
    page,
    limit: 12,
    includeExpired,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Pengumuman" }]} />

      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">
            Pengumuman Sekolah
          </h1>
          <p className="mt-2 max-w-2xl text-base text-ink-muted">
            {includeExpired
              ? "Menampilkan seluruh riwayat pengumuman termasuk yang telah melewati masa berlaku."
              : "Hanya menampilkan pengumuman resmi yang masih berlaku saat ini."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/pengumuman"
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
              !includeExpired
                ? "bg-brand-700 text-white"
                : "border border-border bg-white text-ink hover:bg-brand-50"
            }`}
          >
            Aktif Saja
          </Link>
          <Link
            href="/pengumuman?arsip=1"
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
              includeExpired
                ? "bg-brand-700 text-white"
                : "border border-border bg-white text-ink hover:bg-brand-50"
            }`}
          >
            Termasuk Arsip
          </Link>
        </div>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          title="Belum Ada Pengumuman Aktif"
          description="Pengumuman resmi sekolah yang sedang berlaku akan ditampilkan di sini. Pengumuman yang sudah kedaluwarsa secara otomatis dipindahkan ke arsip."
        />
      ) : (
        <>
          <div className="space-y-4">
            {result.items.map((item) => (
              <AnnouncementCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            buildHref={(p) =>
              `/pengumuman?page=${p}${includeExpired ? "&arsip=1" : ""}`
            }
          />
        </>
      )}
    </div>
  );
}
