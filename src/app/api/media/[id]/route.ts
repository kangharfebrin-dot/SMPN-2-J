import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getEnv } from "@/lib/env";
import { getCurrentSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { resolveSafeStoragePath } from "@/lib/security/upload";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const asset = await prisma.mediaAsset.findFirst({
      where: { id, deletedAt: null },
    });

    if (!asset) {
      return NextResponse.json({ ok: false, error: "Berkas tidak ditemukan." }, { status: 404 });
    }

    if (asset.visibility !== "public") {
      const session = await getCurrentSession();
      if (!session || !hasPermission(session.user.permissions, "media.read")) {
        return NextResponse.json({ ok: false, error: "Akses berkas dibatasi." }, { status: 403 });
      }
    }

    const filePath = resolveSafeStoragePath(getEnv().UPLOAD_DIR, asset.storageKey);
    const bytes = await fs.readFile(filePath);

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(bytes.length),
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": `inline; filename="${asset.originalName}"`,
        "Cache-Control":
          asset.visibility === "public"
            ? "public, max-age=86400, stale-while-revalidate=604800"
            : "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Berkas tidak dapat diakses." }, { status: 404 });
  }
}
