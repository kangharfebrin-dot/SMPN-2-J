import { Prisma, type NotificationType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { RoleKey } from "@/lib/auth/permissions";

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "tokenhash",
  "cookie",
  "secret",
  "authorization",
  "currentpassword",
  "newpassword",
]);

function redactObject(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactObject(item));
  }
  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(key.toLowerCase())) {
        output[key] = "[REDACTED]";
      } else {
        output[key] = redactObject(val);
      }
    }
    return output;
  }
  return value;
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
  ipHash?: string | null;
}): Promise<void> {
  try {
    const sanitizedMetadata = params.metadata
      ? (redactObject(params.metadata) as Prisma.InputJsonValue)
      : undefined;

    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        actorEmail: params.actorEmail ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        summary: params.summary,
        metadata: sanitizedMetadata,
        ipHash: params.ipHash ?? null,
      },
    });
  } catch {
    // Audit write should never break primary request flow if transient DB contention happens
  }
}

export async function createNotificationsForRoles(params: {
  roleKeys: readonly RoleKey[];
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
  excludeUserId?: string;
}): Promise<void> {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      role: { key: { in: [...params.roleKeys] } },
      ...(params.excludeUserId ? { id: { not: params.excludeUserId } } : {}),
    },
    select: { id: true },
  });

  if (users.length === 0) return;

  await prisma.notification.createMany({
    data: users.map((u) => ({
      userId: u.id,
      type: params.type,
      title: params.title,
      message: params.message,
      linkUrl: params.linkUrl ?? null,
    })),
  });
}

export async function createNotificationForUser(params: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
}): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      linkUrl: params.linkUrl ?? null,
    },
  });
}
