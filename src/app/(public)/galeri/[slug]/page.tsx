import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GalleryLightbox } from "@/components/content/GalleryLightbox";
import { getPublishedGalleryAlbumBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = await getPublishedGalleryAlbumBySlug(slug);
  if (!album) {
    return buildPageMetadata({
      title: "Album Tidak Ditemukan",
      path: `/galeri/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: album.title,
    description: album.description || `Album dokumentasi ${album.title}`,
    path: `/galeri/${album.slug}`,
  });
}

export default async function GaleriDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = await getPublishedGalleryAlbumBySlug(slug);
  if (!album) notFound();

  const visibleItems = album.items
    .filter((i) => i.media.visibility === "public" && i.media.consentVerified)
    .map((i) => ({
      id: i.id,
      mediaId: i.media.id,
      altText: i.media.altText,
      caption: i.caption || i.media.caption,
    }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Galeri", href: "/galeri" },
          { label: album.title },
        ]}
      />

      <div className="mb-8 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="info">{album.category}</Badge>
          <Badge tone="neutral">{album.year}</Badge>
          {album.eventDate && (
            <span className="text-xs text-ink-muted">
              {formatDateId(album.eventDate)}
            </span>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
          {album.title}
        </h1>
        {album.description && (
          <p className="mt-2 max-w-3xl text-base text-ink-muted">
            {album.description}
          </p>
        )}
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          title="Belum Ada Foto yang Tersedia"
          description="Foto di dalam album ini masih menunggu verifikasi izin publikasi."
        />
      ) : (
        <GalleryLightbox items={visibleItems} />
      )}

      <div className="mt-8">
        <Link href="/galeri" className="text-sm font-semibold text-brand-700 hover:underline">
          ← Kembali ke daftar album galeri
        </Link>
      </div>
    </div>
  );
}
