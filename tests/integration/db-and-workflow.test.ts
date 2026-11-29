import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { hashPassword, hashToken, verifyPassword } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { validateStatusTransition, type ContentStatusValue } from "@/lib/workflow/content-status";
import { DEFAULT_ROLES } from "@/lib/auth/permissions";
import { listActiveAnnouncements, listPublicDocuments } from "@/server/services/public-data-service";
import { getPublishedNewsBySlug } from "@/server/services/news-service";

const prisma = new PrismaClient();
const testTag = `vitest-${Date.now()}`;

describe("Database & Workflow Integration (PostgreSQL)", () => {
  let contributorId = "";
  let editorId = "";
  let adminId = "";
  let categoryId = "";
  let createdNewsId = "";
  let createdMediaId = "";
  let createdDocId = "";
  let createdAnnouncementId = "";

  beforeAll(async () => {
    const [contribRole, editorRole, adminRole, category] = await Promise.all([
      prisma.role.findUniqueOrThrow({ where: { key: "contributor" } }),
      prisma.role.findUniqueOrThrow({ where: { key: "editor" } }),
      prisma.role.findUniqueOrThrow({ where: { key: "school_admin" } }),
      prisma.newsCategory.findFirstOrThrow(),
    ]);
    categoryId = category.id;

    const passHash = await hashPassword("IntegrationTest#2026!");
    const [u1, u2, u3] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Test Contributor",
          email: `${testTag}-contrib@test.local`,
          passwordHash: passHash,
          roleId: contribRole.id,
        },
      }),
      prisma.user.create({
        data: {
          name: "Test Editor",
          email: `${testTag}-editor@test.local`,
          passwordHash: passHash,
          roleId: editorRole.id,
        },
      }),
      prisma.user.create({
        data: {
          name: "Test Admin",
          email: `${testTag}-admin@test.local`,
          passwordHash: passHash,
          roleId: adminRole.id,
        },
      }),
    ]);

    contributorId = u1.id;
    editorId = u2.id;
    adminId = u3.id;
  });

  afterAll(async () => {
    if (createdDocId) {
      await prisma.document.deleteMany({ where: { id: createdDocId } });
    }
    if (createdMediaId) {
      await prisma.mediaAsset.deleteMany({ where: { id: createdMediaId } });
    }
    if (createdNewsId) {
      await prisma.contentRevision.deleteMany({
        where: { entityType: "news", entityId: createdNewsId },
      });
      await prisma.slugRedirect.deleteMany({
        where: { oldSlug: { startsWith: testTag } },
      });
      await prisma.news.deleteMany({ where: { id: createdNewsId } });
    }
    if (createdAnnouncementId) {
      await prisma.announcement.deleteMany({ where: { id: createdAnnouncementId } });
    }
    await prisma.rateLimitEntry.deleteMany({
      where: { key: { startsWith: testTag } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [contributorId, editorId, adminId].filter(Boolean) } },
    });
    await prisma.$disconnect();
  });

  it("verifies seeded roles and permissions count", async () => {
    const roles = await prisma.role.findMany({ include: { permissions: true } });
    expect(roles.length).toBeGreaterThanOrEqual(4);
    const superAdmin = roles.find((r) => r.key === "super_admin");
    expect(superAdmin?.permissions.length).toBeGreaterThanOrEqual(45);
  });

  it("runs complete editorial workflow and slug redirect end-to-end in PostgreSQL", async () => {
    const initialSlug = `${testTag}-berita-awal`;
    const updatedSlug = `${testTag}-berita-resmi`;

    const draft = await prisma.news.create({
      data: {
        title: `Uji Berita ${testTag}`,
        slug: initialSlug,
        excerpt: "Ringkasan uji alur editorial berita.",
        bodyHtml: "<p>Isi berita uji coba integrasi.</p>",
        categoryId,
        status: "draft",
        authorId: contributorId,
      },
    });
    createdNewsId = draft.id;

    // 1. Contributor submits
    expect(
      validateStatusTransition({
        module: "news",
        from: draft.status as ContentStatusValue,
        to: "submitted",
        userPermissions: DEFAULT_ROLES.contributor.permissions,
      }).allowed,
    ).toBe(true);

    await prisma.news.update({
      where: { id: draft.id },
      data: { status: "submitted" },
    });

    // 2. Editor reviews & requests revision
    await prisma.news.update({
      where: { id: draft.id },
      data: { status: "in_review", reviewedById: editorId },
    });
    await prisma.news.update({
      where: { id: draft.id },
      data: { status: "revision_required", reviewNotes: "Perjelas lokasi." },
    });

    // 3. Contributor resubmits, Editor approves, Admin publishes
    await prisma.news.update({
      where: { id: draft.id },
      data: { status: "submitted" },
    });
    await prisma.news.update({
      where: { id: draft.id },
      data: { status: "approved", approvedById: editorId },
    });
    await prisma.news.update({
      where: { id: draft.id },
      data: {
        status: "published",
        slug: updatedSlug,
        publishedAt: new Date(),
        publishedById: adminId,
      },
    });

    await prisma.slugRedirect.create({
      data: {
        entityType: "news",
        oldSlug: initialSlug,
        newSlug: updatedSlug,
      },
    });

    const byOldSlug = await getPublishedNewsBySlug(initialSlug);
    expect(byOldSlug.redirectToSlug).toBe(updatedSlug);

    const byNewSlug = await getPublishedNewsBySlug(updatedSlug);
    expect(byNewSlug.article?.title).toBe(`Uji Berita ${testTag}`);
  });

  it("enforces internal-only documents exclusion and expired announcement filtering", async () => {
    const media = await prisma.mediaAsset.create({
      data: {
        storageKey: `${testTag}/doc.pdf`,
        originalName: "internal.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
        mediaType: "document",
        altText: "Dokumen internal",
        visibility: "private",
        consentVerified: false,
        uploadedById: adminId,
      },
    });
    createdMediaId = media.id;

    const internalDoc = await prisma.document.create({
      data: {
        title: `Dokumen Rahasia ${testTag}`,
        slug: `${testTag}-internal-doc`,
        category: "Internal",
        mediaId: media.id,
        isPublic: false,
        status: "published",
        authorId: adminId,
      },
    });
    createdDocId = internalDoc.id;

    const publicDocs = await listPublicDocuments({ search: testTag });
    expect(publicDocs.items.some((d) => d.id === internalDoc.id)).toBe(false);

    const expiredAnnouncement = await prisma.announcement.create({
      data: {
        title: `Pengumuman Lama ${testTag}`,
        slug: `${testTag}-expired`,
        category: "umum",
        summary: "Sudah kedaluwarsa.",
        bodyHtml: "<p>Sudah kedaluwarsa.</p>",
        status: "published",
        expiresAt: new Date(Date.now() - 60_000),
        authorId: adminId,
      },
    });
    createdAnnouncementId = expiredAnnouncement.id;

    const active = await listActiveAnnouncements({ limit: 50 });
    expect(active.items.some((a) => a.id === expiredAnnouncement.id)).toBe(false);
  });

  it("enforces database-backed rate limiting and session revocation", async () => {
    const key = `${testTag}:rate`;
    const r1 = await checkRateLimit({ key, maxRequests: 2, windowSeconds: 60 });
    const r2 = await checkRateLimit({ key, maxRequests: 2, windowSeconds: 60 });
    const r3 = await checkRateLimit({ key, maxRequests: 2, windowSeconds: 60 });

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: contributorId } });
    expect(await verifyPassword("IntegrationTest#2026!", user.passwordHash)).toBe(true);

    const tokenHash = hashToken(`${testTag}-session-token`);
    const sess = await prisma.session.create({
      data: {
        userId: contributorId,
        tokenHash,
        expiresAt: new Date(Date.now() + 3600_000),
      },
    });
    expect(sess.revokedAt).toBeNull();

    await prisma.session.updateMany({
      where: { userId: contributorId },
      data: { revokedAt: new Date() },
    });
    const revoked = await prisma.session.findUniqueOrThrow({ where: { id: sess.id } });
    expect(revoked.revokedAt).not.toBeNull();
  });
});
