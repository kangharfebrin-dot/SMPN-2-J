import { prisma } from "@/lib/db/prisma";

/**
 * Transitions due scheduled items (`scheduledFor <= now`) to `published` cleanly.
 * Safe to invoke lazily on public/admin reads without requiring an external cron daemon.
 */
export async function syncScheduledPublications(): Promise<number> {
  const now = new Date();
  let publishedCount = 0;

  try {
    const dueNews = await prisma.news.updateMany({
      where: {
        status: "scheduled",
        scheduledFor: { lte: now },
        deletedAt: null,
      },
      data: {
        status: "published",
        publishedAt: now,
      },
    });
    publishedCount += dueNews.count;

    const duePages = await prisma.page.updateMany({
      where: {
        status: "scheduled",
        scheduledFor: { lte: now },
        deletedAt: null,
      },
      data: {
        status: "published",
        publishedAt: now,
      },
    });
    publishedCount += duePages.count;
  } catch {
    // Ignore transient sync errors so public reads remain resilient
  }

  return publishedCount;
}
