import { prisma } from "@/lib/db/prisma";
import { getJakartaDayDate } from "@/lib/utils/date";

/**
 * Privacy-respecting aggregate view counter (no IP, cookie, or personal identifiers).
 */
export async function recordPageView(params: {
  path: string;
  entityType?: string;
  entitySlug?: string;
}): Promise<void> {
  try {
    const viewDate = getJakartaDayDate();
    await prisma.pageViewMetric.upsert({
      where: {
        path_viewDate: {
          path: params.path.slice(0, 200),
          viewDate,
        },
      },
      create: {
        path: params.path.slice(0, 200),
        entityType: params.entityType ?? null,
        entitySlug: params.entitySlug ?? null,
        viewDate,
        views: 1,
      },
      update: {
        views: { increment: 1 },
      },
    });
  } catch {
    // Non-critical telemetry must never break rendering
  }
}
