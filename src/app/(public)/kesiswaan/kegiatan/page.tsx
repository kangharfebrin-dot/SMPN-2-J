import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { EventItemCard } from "@/components/content/ContentCards";
import { listPublishedEvents } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Kegiatan Siswa",
    description: "Agenda dan dokumentasi kegiatan kesiswaan SMP Negeri 2 Juwangi.",
    path: "/kesiswaan/kegiatan",
  });
}

export default async function KesiswaanKegiatanPage() {
  const { items } = await listPublishedEvents({ limit: 20 });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Kesiswaan", href: "/kesiswaan" },
          { label: "Kegiatan Siswa" },
        ]}
      />
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Kegiatan Siswa
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Daftar agenda kegiatan peserta didik dan sekolah yang telah dipublikasikan.
        </p>
      </div>
      {items.length === 0 ? (
        <EmptyState
          title="Belum Ada Kegiatan Terjadwal"
          description="Jadwal kegiatan kesiswaan akan muncul setelah ditambahkan dan diterbitkan melalui CMS."
          actionLabel="Lihat Agenda Lengkap"
          actionHref="/agenda"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((ev) => (
            <EventItemCard key={ev.id} item={ev} />
          ))}
        </div>
      )}
    </div>
  );
}
