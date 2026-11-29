import type { Metadata } from "next";
import { getEnv } from "@/lib/env";
import type { SchoolProfileConfig } from "@/lib/content/canonical-school";

export function buildPageMetadata(params: {
  title: string;
  description?: string;
  path: string;
  noIndex?: boolean;
  imageUrl?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const canonicalUrl = `${siteUrl}${params.path.startsWith("/") ? params.path : `/${params.path}`}`;
  const fullTitle = params.title.includes("SMP Negeri 2 Juwangi")
    ? params.title
    : `${params.title} | SMP Negeri 2 Juwangi`;
  const description =
    params.description ||
    "Website resmi SMP Negeri 2 Juwangi (NPSN 20308482), Desa Kayen, Kec. Juwangi, Kab. Boyolali, Jawa Tengah.";

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(params.noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: "SMP Negeri 2 Juwangi",
      locale: "id_ID",
      type: params.type ?? "website",
      ...(params.publishedTime ? { publishedTime: params.publishedTime } : {}),
      ...(params.imageUrl
        ? {
            images: [
              {
                url: params.imageUrl.startsWith("http")
                  ? params.imageUrl
                  : `${siteUrl}${params.imageUrl}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: params.imageUrl ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
    },
  };
}

/**
 * Generates Schema.org School JSON-LD strictly using verified fields only.
 */
export function buildSchoolJsonLd(profile: SchoolProfileConfig): Record<string, unknown> {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const publishedEmail =
    profile.contact.emailPublicationApproved && profile.contact.email
      ? profile.contact.email
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "School",
    name: profile.displayName,
    alternateName: profile.shortName,
    url: profile.contact.officialWebsite || siteUrl,
    foundingDate: profile.establishedDate,
    identifier: {
      "@type": "PropertyValue",
      name: "NPSN",
      value: profile.npsn,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: profile.address.street,
      addressLocality: `${profile.address.village}, ${profile.address.district}`,
      addressRegion: `${profile.address.regency}, ${profile.address.province}`,
      addressCountry: "ID",
      ...(profile.address.postalCode ? { postalCode: profile.address.postalCode } : {}),
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: profile.location.latitude,
      longitude: profile.location.longitude,
    },
    ...(publishedEmail ? { email: publishedEmail } : {}),
    ...(profile.contact.phone ? { telephone: profile.contact.phone } : {}),
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  slug: string;
  publishedAt: Date;
  updatedAt: Date;
  authorName?: string | null;
  imageUrl?: string | null;
}): Record<string, unknown> {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: params.title,
    description: params.description,
    mainEntityOfPage: `${siteUrl}/berita/${params.slug}`,
    datePublished: params.publishedAt.toISOString(),
    dateModified: params.updatedAt.toISOString(),
    author: {
      "@type": params.authorName ? "Person" : "Organization",
      name: params.authorName || "Redaksi SMP Negeri 2 Juwangi",
    },
    publisher: {
      "@type": "Organization",
      name: "SMP Negeri 2 Juwangi",
    },
    ...(params.imageUrl
      ? {
          image: [
            params.imageUrl.startsWith("http")
              ? params.imageUrl
              : `${siteUrl}${params.imageUrl}`,
          ],
        }
      : {}),
  };
}
