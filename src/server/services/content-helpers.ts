import { toSlug } from "@/lib/utils/slug";

/**
 * Generates a unique slug using a supplied availability check callback.
 */
export async function ensureUniqueSlug(
  baseText: string,
  existsFn: (candidate: string) => Promise<boolean>,
): Promise<string> {
  const base = toSlug(baseText);
  if (!(await existsFn(base))) {
    return base;
  }
  for (let i = 2; i <= 50; i += 1) {
    const candidate = `${base}-${i}`;
    if (!(await existsFn(candidate))) {
      return candidate;
    }
  }
  return `${base}-${Date.now()}`;
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 10) {
  const pageRaw = Number(searchParams.get("page") || "1");
  const limitRaw = Number(searchParams.get("limit") || String(defaultLimit));
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const limit =
    Number.isFinite(limitRaw) && limitRaw >= 1 && limitRaw <= 50
      ? Math.floor(limitRaw)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}
