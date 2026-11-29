import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db/prisma";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/profil",
    "/profil/identitas",
    "/profil/sejarah",
    "/profil/visi-misi",
    "/profil/struktur-organisasi",
    "/profil/kepala-sekolah",
    "/profil/fasilitas",
    "/guru",
    "/akademik",
    "/program",
    "/kesiswaan",
    "/kesiswaan/osis",
    "/kesiswaan/ekstrakurikuler",
    "/kesiswaan/prestasi",
    "/kesiswaan/kegiatan",
    "/prestasi",
    "/berita",
    "/pengumuman",
    "/agenda",
    "/galeri",
    "/ppdb",
    "/unduhan",
    "/faq",
    "/aspirasi",
    "/kontak",
    "/kebijakan-privasi",
    "/ketentuan-penggunaan",
    "/aksesibilitas",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/berita" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  try {
    const [news, albums] = await Promise.all([
      prisma.news.findMany({
        where: { status: "published", deletedAt: null },
        select: { slug: true, updatedAt: true },
        orderBy: { publishedAt: "desc" },
        take: 200,
      }),
      prisma.galleryAlbum.findMany({
        where: { status: "published", consentVerified: true },
        select: { slug: true, updatedAt: true },
        take: 100,
      }),
    ]);

    for (const item of news) {
      entries.push({
        url: `${siteUrl}/berita/${item.slug}`,
        lastModified: item.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const album of albums) {
      entries.push({
        url: `${siteUrl}/galeri/${album.slug}`,
        lastModified: album.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch {
    // Fallback to static routes if DB unreachable at build time
  }

  return entries;
}
