import React from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Calendar, User, Share2 } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { NewsCard } from "@/components/content/ContentCards";
import { getPublishedNewsBySlug } from "@/server/services/news-service";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo/metadata";
import { formatDateId } from "@/lib/utils/date";
import { recordPageView } from "@/lib/analytics/page-views";
import { prisma } from "@/lib/db/prisma";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { article } = await getPublishedNewsBySlug(slug);
  if (!article) {
    return buildPageMetadata({
      title: "Berita Tidak Ditemukan",
      path: `/berita/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    path: `/berita/${article.slug}`,
    type: "article",
    publishedTime: (article.publishedAt ?? article.createdAt).toISOString(),
    imageUrl:
      article.coverMedia && article.coverMedia.visibility === "public"
        ? `/api/media/${article.coverMedia.id}`
        : null,
  });
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { redirectToSlug, article, related } = await getPublishedNewsBySlug(slug);

  if (redirectToSlug) {
    permanentRedirect(`/berita/${redirectToSlug}`);
  }
  if (!article) {
    notFound();
  }

  await Promise.all([
    recordPageView({
      path: `/berita/${article.slug}`,
      entityType: "news",
      entitySlug: article.slug,
    }),
    prisma.news
      .update({ where: { id: article.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => undefined),
  ]);

  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const shareUrl = `${siteUrl}/berita/${article.slug}`;
  const coverUrl =
    article.coverMedia && article.coverMedia.visibility === "public"
      ? `/api/media/${article.coverMedia.id}`
      : null;

  const jsonLd = buildArticleJsonLd({
    title: article.title,
    description: article.excerpt,
    slug: article.slug,
    publishedAt: article.publishedAt ?? article.createdAt,
    updatedAt: article.updatedAt,
    authorName: article.authorDisplayName,
    imageUrl: coverUrl,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Berita", href: "/berita" },
          { label: article.category.name, href: `/berita?kategori=${article.category.slug}` },
          { label: article.title },
        ]}
      />

      <article className="rounded-2xl border border-border bg-white p-6 shadow-2xs sm:p-10">
        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
          <Badge tone="info">{article.category.name}</Badge>
          {article.publishedAt && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <time dateTime={article.publishedAt.toISOString()}>
                {formatDateId(article.publishedAt, { withTime: true })}
              </time>
            </span>
          )}
          {article.authorDisplayName && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <span>{article.authorDisplayName}</span>
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-tight text-ink sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          {article.excerpt}
        </p>

        {coverUrl && article.coverMedia && (
          <figure className="mt-6 overflow-hidden rounded-xl border border-border bg-brand-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt={article.coverMedia.altText}
              className="max-h-[480px] w-full object-cover"
            />
            {article.coverMedia.caption && (
              <figcaption className="border-t border-border bg-surface px-4 py-2.5 text-xs text-ink-muted">
                {article.coverMedia.caption}
              </figcaption>
            )}
          </figure>
        )}

        <div
          className="prose-school mt-8"
          dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
        />

        {article.supportingMedia.length > 0 && (
          <section className="mt-10 border-t border-border pt-6">
            <h2 className="text-lg font-bold text-ink">Dokumentasi Pendukung</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {article.supportingMedia
                .filter((sm) => sm.media.visibility === "public")
                .map((sm) => (
                  <figure
                    key={sm.id}
                    className="overflow-hidden rounded-xl border border-border bg-surface"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/media/${sm.media.id}`}
                      alt={sm.media.altText}
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                    {(sm.caption || sm.media.caption) && (
                      <figcaption className="px-3.5 py-2 text-xs text-ink-muted">
                        {sm.caption || sm.media.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
            </div>
          </section>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-sm">
          <div className="inline-flex items-center gap-2 text-ink-muted">
            <Share2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <span>Tautan resmi artikel:</span>
            <code className="rounded bg-surface px-2 py-0.5 text-xs text-ink">
              {shareUrl}
            </code>
          </div>
          <Link
            href="/berita"
            className="font-semibold text-brand-700 hover:underline"
          >
            ← Kembali ke daftar berita
          </Link>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-bold text-ink">Berita Terkait</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
