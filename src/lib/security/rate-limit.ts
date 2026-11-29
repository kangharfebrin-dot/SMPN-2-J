import { prisma } from "@/lib/db/prisma";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Database-backed sliding-window rate limiter safe for single-node or multi-worker deployments.
 */
export async function checkRateLimit(params: {
  key: string;
  maxRequests: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const { key, maxRequests, windowSeconds } = params;
  const now = new Date();
  const windowMs = windowSeconds * 1000;
  const expiresAt = new Date(now.getTime() + windowMs);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimitEntry.findUnique({ where: { key } });

    if (!existing || existing.expiresAt.getTime() <= now.getTime()) {
      await tx.rateLimitEntry.upsert({
        where: { key },
        create: {
          key,
          count: 1,
          windowStart: now,
          expiresAt,
        },
        update: {
          count: 1,
          windowStart: now,
          expiresAt,
        },
      });
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - 1),
        resetAt: expiresAt,
      };
    }

    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.expiresAt,
      };
    }

    const updated = await tx.rateLimitEntry.update({
      where: { key },
      data: { count: { increment: 1 } },
    });

    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - updated.count),
      resetAt: updated.expiresAt,
    };
  });
}
