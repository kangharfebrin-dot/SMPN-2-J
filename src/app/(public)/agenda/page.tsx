import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { AgendaCalendar } from "@/components/content/AgendaCalendar";
import { listPublishedEvents } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Agenda Sekolah",
    description:
      "Jadwal kegiatan dan kalender acara resmi SMP Negeri 2 Juwangi.",
    path: "/agenda",
  });
}

export default async function AgendaPage() {
  const result = await listPublishedEvents({ limit: 50, upcomingOnly: false });

  const serialized = result.items.map((ev) => ({
    id: ev.id,
    title: ev.title,
    category: ev.category,
    description: ev.description,
    location: ev.location,
    startAt: ev.startAt.toISOString(),
    endAt: ev.endAt ? ev.endAt.toISOString() : null,
    isAllDay: ev.isAllDay,
    eventStatus: ev.eventStatus,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Agenda" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Agenda Kegiatan Sekolah
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Daftar agenda dan kalender kegiatan SMP Negeri 2 Juwangi (zona waktu
          WIB / Asia/Jakarta).
        </p>
      </div>

      {serialized.length === 0 ? (
        <EmptyState
          title="Belum Ada Agenda Diterbitkan"
          description="Jadwal kegiatan resmi sekolah akan ditampilkan di halaman ini setelah diverifikasi dan diterbitkan melalui CMS."
        />
      ) : (
        <AgendaCalendar events={serialized} />
      )}
    </div>
  );
}
