import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId, isAnnouncementActive } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await prisma.announcement.findFirst({
    where: { slug, status: "published", deletedAt: null },
  });
  if (!item) {
    return buildPageMetadata({
      title: "Pengumuman Tidak Ditemukan",
      path: `/pengumuman/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: item.title,
    description: item.summary,
    path: `/pengumuman/${item.slug}`,
  });
}

export default async function PengumumanDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await prisma.announcement.findFirst({
    where: { slug, status: "published", deletedAt: null },
  });
  if (!item) notFound();

  const isActive = isAnnouncementActive(item);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Pengumuman", href: "/pengumuman" },
          { label: item.title },
        ]}
      />
      <article className="rounded-2xl border border-border bg-white p-6 shadow-2xs sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={isActive ? "success" : "warning"} withDot>
            {isActive ? "Berlaku" : "Masa Berlaku Berakhir"}
          </Badge>
          <Badge tone="info">{item.category}</Badge>
          {item.publishedAt && (
            <span className="text-xs text-ink-muted">
              Diterbitkan: {formatDateId(item.publishedAt)}
            </span>
          )}
        </div>
        <h1 className="mt-4 text-3xl font-bold text-ink">{item.title}</h1>
        <p className="mt-2 text-base text-ink-muted">{item.summary}</p>
        {item.expiresAt && (
          <p className="mt-3 text-xs font-semibold text-ink-muted">
            Batas masa berlaku: {formatDateId(item.expiresAt, { withTime: true })}
          </p>
        )}
        <div
          className="prose-school mt-8 border-t border-border pt-6"
          dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
        />
        <div className="mt-8 border-t border-border pt-4">
          <Link href="/pengumuman" className="text-sm font-semibold text-brand-700 hover:underline">
            ← Kembali ke daftar pengumuman
          </Link>
        </div>
      </article>
    </div>
  );
}
