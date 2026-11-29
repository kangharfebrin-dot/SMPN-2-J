import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getEnv } from "@/lib/env";
import { generateOpaqueToken, hashIpAddress, hashToken } from "@/lib/security/crypto";
import { hasPermission, type PermissionKey, type RoleKey } from "@/lib/auth/permissions";

export const SESSION_COOKIE_NAME = "smpn2j_session";

export interface AuthenticatedSession {
  sessionId: string;
  user: {
    id: string;
    name: string;
    email: string;
    roleKey: RoleKey;
    roleName: string;
    permissions: string[];
  };
}

export async function getRequestClientIpHash(): Promise<string | null> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = hdrs.get("x-real-ip")?.trim();
  return hashIpAddress(forwarded || realIp || null);
}

export async function getRequestUserAgent(): Promise<string | null> {
  const hdrs = await headers();
  return hdrs.get("user-agent")?.slice(0, 250) ?? null;
}

/**
 * Validates Origin/Host for mutating API requests to defend against CSRF.
 */
export function verifyRequestOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin) {
    // Allow non-browser server/test calls without Origin when testing or explicitly handled,
    // while checking Referer if present.
    const referer = request.headers.get("referer");
    if (!referer) return true;
    try {
      const refUrl = new URL(referer);
      return host ? refUrl.host === host : true;
    } catch {
      return false;
    }
  }

  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) {
      return true;
    }
    const configuredUrl = new URL(getEnv().NEXT_PUBLIC_SITE_URL);
    return originUrl.host === configuredUrl.host;
  } catch {
    return false;
  }
}

export async function createSession(params: {
  userId: string;
  ipHash?: string | null;
  userAgent?: string | null;
}): Promise<{ rawToken: string; expiresAt: Date }> {
  const ttlHours = getEnv().SESSION_TTL_HOURS;
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      expiresAt,
      ipHash: params.ipHash ?? null,
      userAgent: params.userAgent ?? null,
    },
  });

  return { rawToken, expiresAt };
}

export async function setSessionCookie(rawToken: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  const hdrs = await headers();
  const forwardedProto = hdrs.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    getEnv().NEXT_PUBLIC_SITE_URL.startsWith("https://");

  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.revokedAt !== null) return null;
  if (session.expiresAt.getTime() <= now.getTime()) return null;
  if (!session.user.isActive) return null;

  // Invalidate sessions created before last password change
  if (
    session.user.passwordChangedAt &&
    session.createdAt.getTime() < session.user.passwordChangedAt.getTime()
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      roleKey: session.user.role.key as RoleKey,
      roleName: session.user.role.name,
      permissions: session.user.role.permissions.map((rp) => rp.permission.key),
    },
  };
}

export async function revokeSessionById(sessionId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function requireAdminPageSession(
  requiredPermission?: PermissionKey,
): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (requiredPermission && !hasPermission(session.user.permissions, requiredPermission)) {
    redirect("/admin/dashboard?error=forbidden");
  }
  return session;
}

export async function requireApiSession(
  requiredPermission?: PermissionKey,
): Promise<
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; status: 401 | 403; error: string }
> {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false, status: 401, error: "Sesi tidak valid atau telah berakhir." };
  }
  if (requiredPermission && !hasPermission(session.user.permissions, requiredPermission)) {
    return {
      ok: false,
      status: 403,
      error: "Anda tidak memiliki izin untuk melakukan tindakan ini.",
    };
  }
  return { ok: true, session };
}
