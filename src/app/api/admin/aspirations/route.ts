import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { parsePagination } from "@/server/services/content-helpers";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("aspirations.read");
    if (!guard.ok) return guard.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 20);
    const status = sp.get("status")?.trim();

    const where = status ? { status: status as never } : {};
    const [items, total] = await Promise.all([
      prisma.aspiration.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          handledBy: { select: { id: true, name: true } },
        },
      }),
      prisma.aspiration.count({ where }),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err, "admin.aspirations.list");
  }
}
