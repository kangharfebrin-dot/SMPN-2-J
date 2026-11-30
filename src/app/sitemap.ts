import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";
import { getDynamicSitemapData } from "@/server/services/public-content.service";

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
    const [news, albums] = await getDynamicSitemapData();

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
