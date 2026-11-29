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
    const doc = await prisma.document.findUnique({
      where: { id },
      include: { media: true },
    });

    if (!doc || doc.media.deletedAt !== null) {
      return NextResponse.json({ ok: false, error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    const isPubliclyAvailable = doc.status === "published" && doc.isPublic;
    if (!isPubliclyAvailable) {
      const session = await getCurrentSession();
      if (!session || !hasPermission(session.user.permissions, "documents.read")) {
        return NextResponse.json(
          { ok: false, error: "Dokumen bersifat internal atau belum diterbitkan." },
          { status: 403 },
        );
      }
    } else {
      await prisma.document.update({
        where: { id: doc.id },
        data: { downloadCount: { increment: 1 } },
      });
    }

    const filePath = resolveSafeStoragePath(getEnv().UPLOAD_DIR, doc.media.storageKey);
    const bytes = await fs.readFile(filePath);

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": doc.media.mimeType,
        "Content-Length": String(bytes.length),
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": `attachment; filename="${doc.media.originalName}"`,
        "Cache-Control": isPubliclyAvailable ? "public, max-age=3600" : "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Dokumen tidak dapat diunduh." }, { status: 404 });
  }
}
