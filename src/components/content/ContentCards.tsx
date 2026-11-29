import React from "react";
import Link from "next/link";
import { Calendar, MapPin, Tag, ArrowUpRight, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDateId } from "@/lib/utils/date";

export interface NewsCardData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: Date | null;
  category: { name: string; slug: string };
  coverMedia: { id: string; altText: string; visibility: string } | null;
}

export function NewsCard({ item }: { item: NewsCardData }) {
  const showCover = item.coverMedia && item.coverMedia.visibility === "public";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-2xs transition-shadow hover:shadow-md">
      <Link
        href={`/berita/${item.slug}`}
        className="relative aspect-video w-full overflow-hidden bg-brand-50"
      >
        {showCover && item.coverMedia ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/media/${item.coverMedia.id}`}
            alt={item.coverMedia.altText}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand-500">
            <ImageIcon className="h-10 w-10" aria-hidden="true" />
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <Badge tone="info">{item.category.name}</Badge>
          {item.publishedAt && (
            <time dateTime={item.publishedAt.toISOString()}>
              {formatDateId(item.publishedAt, { shortMonth: true })}
            </time>
          )}
        </div>
        <h3 className="text-lg font-bold leading-snug text-ink">
          <Link
            href={`/berita/${item.slug}`}
            className="hover:text-brand-700 hover:underline"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-muted">
          {item.excerpt}
        </p>
        <div className="mt-4 pt-3 border-t border-border">
          <Link
            href={`/berita/${item.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            <span>Baca selengkapnya</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function AnnouncementCard({
  item,
}: {
  item: {
    id: string;
    title: string;
    slug: string;
    category: string;
    priority: string;
    summary: string;
    publishedAt: Date | null;
    expiresAt: Date | null;
  };
}) {
  const tone =
    item.priority === "urgent"
      ? "danger"
      : item.priority === "important"
        ? "warning"
        : "info";
  const priorityLabel =
    item.priority === "urgent"
      ? "Mendesak"
      : item.priority === "important"
        ? "Penting"
        : "Informasi";

  return (
    <article className="rounded-xl border border-border bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={tone} withDot>
          {priorityLabel}
        </Badge>
        <Badge tone="neutral">
          <Tag className="h-3 w-3" aria-hidden="true" />
          <span>{item.category}</span>
        </Badge>
        {item.publishedAt && (
          <span className="text-xs text-ink-muted">
            Terbit: {formatDateId(item.publishedAt, { shortMonth: true })}
          </span>
        )}
      </div>
      <h3 className="mt-3 text-base font-bold text-ink">
        <Link
          href={`/pengumuman/${item.slug}`}
          className="hover:text-brand-700 hover:underline"
        >
          {item.title}
        </Link>
      </h3>
      <p className="mt-1.5 text-sm text-ink-muted">{item.summary}</p>
      {item.expiresAt && (
        <p className="mt-2.5 text-xs font-medium text-ink-muted">
          Berlaku sampai: {formatDateId(item.expiresAt)}
        </p>
      )}
    </article>
  );
}

export function EventItemCard({
  item,
}: {
  item: {
    id: string;
    title: string;
    category: string;
    description: string;
    location: string | null;
    startAt: Date;
    endAt: Date | null;
    isAllDay: boolean;
    eventStatus: string;
  };
}) {
  const statusMap: Record<string, { label: string; tone: "info" | "success" | "neutral" | "danger" }> = {
    upcoming: { label: "Akan Datang", tone: "info" },
    ongoing: { label: "Berlangsung", tone: "success" },
    completed: { label: "Selesai", tone: "neutral" },
    cancelled: { label: "Dibatalkan", tone: "danger" },
  };
  const meta = statusMap[item.eventStatus] ?? { label: item.eventStatus, tone: "neutral" as const };

  return (
    <article className="rounded-xl border border-border bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <time dateTime={item.startAt.toISOString()}>
            {formatDateId(item.startAt, { withTime: !item.isAllDay })}
          </time>
        </span>
        <Badge tone={meta.tone} withDot>
          {meta.label}
        </Badge>
      </div>
      <h3 className="mt-2.5 text-base font-bold text-ink">{item.title}</h3>
      <p className="mt-1.5 text-sm text-ink-muted">{item.description}</p>
      {item.location && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-muted">
          <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          <span>{item.location}</span>
        </p>
      )}
    </article>
  );
}
