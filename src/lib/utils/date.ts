const JAKARTA_TZ = "Asia/Jakarta";

export function formatDateId(
  date: Date | string | null | undefined,
  options: { withTime?: boolean; shortMonth?: boolean } = {},
): string {
  if (!date) return "-";
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return "-";

  const baseFormatter = new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TZ,
    day: "numeric",
    month: options.shortMonth ? "short" : "long",
    year: "numeric",
    ...(options.withTime
      ? {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }
      : {}),
  });

  const formatted = baseFormatter.format(parsed);
  return options.withTime ? `${formatted} WIB` : formatted;
}

export function isAnnouncementActive(
  announcement: {
    status: string;
    startsAt: Date | null;
    expiresAt: Date | null;
  },
  now: Date = new Date(),
): boolean {
  if (announcement.status !== "published") return false;
  if (announcement.startsAt && announcement.startsAt.getTime() > now.getTime()) {
    return false;
  }
  if (announcement.expiresAt && announcement.expiresAt.getTime() < now.getTime()) {
    return false;
  }
  return true;
}

export function isAnnouncementExpiringSoon(
  expiresAt: Date | null,
  withinDays = 7,
  now: Date = new Date(),
): boolean {
  if (!expiresAt) return false;
  const diffMs = expiresAt.getTime() - now.getTime();
  return diffMs > 0 && diffMs <= withinDays * 24 * 60 * 60 * 1000;
}

export function getJakartaDayDate(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${parts}T00:00:00.000Z`);
}
