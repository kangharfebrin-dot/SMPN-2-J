import React from "react";
import { Calendar, MapPin, User } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { listPublishedExtracurriculars } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Ekstrakurikuler",
    description:
      "Daftar kegiatan ekstrakurikuler aktif dan terverifikasi di SMP Negeri 2 Juwangi.",
    path: "/kesiswaan/ekstrakurikuler",
  });
}

export default async function EkstrakurikulerPage() {
  const items = await listPublishedExtracurriculars();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Kesiswaan", href: "/kesiswaan" },
          { label: "Ekstrakurikuler" },
        ]}
      />
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Ekstrakurikuler
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Kegiatan ekstrakurikuler aktif untuk pengembangan potensi peserta didik
          SMP Negeri 2 Juwangi.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Daftar Ekstrakurikuler Belum Diterbitkan"
          description="Informasi cabang ekstrakurikuler, pembina, dan jadwal latihan resmi akan tampil di sini setelah diverifikasi oleh pihak sekolah."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
            >
              {item.coverMedia && item.coverMedia.visibility === "public" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${item.coverMedia.id}`}
                  alt={item.coverMedia.altText}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-5">
                <Badge tone="info">{item.category}</Badge>
                <h2 className="mt-2.5 text-lg font-bold text-ink">{item.name}</h2>
                <p className="mt-1.5 text-sm text-ink-muted">{item.description}</p>
                <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-ink-muted">
                  {item.coachName && (
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      <span>Pembina: {item.coachName}</span>
                    </div>
                  )}
                  {item.schedule && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      <span>Jadwal: {item.schedule}</span>
                    </div>
                  )}
                  {item.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      <span>Lokasi: {item.location}</span>
                    </div>
                  )}
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
