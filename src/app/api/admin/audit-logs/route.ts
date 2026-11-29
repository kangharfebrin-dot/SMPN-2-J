import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { parsePagination } from "@/server/services/content-helpers";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("audit.read");
    if (!guard.ok) return guard.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 25);
    const entityType = sp.get("entityType")?.trim();
    const action = sp.get("action")?.trim();

    const where = {
      ...(entityType ? { entityType } : {}),
      ...(action ? { action: { contains: action, mode: "insensitive" as const } } : {}),
    };

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err, "admin.audit.list");
  }
}
