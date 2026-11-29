import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../../src/lib/security/crypto";

const prisma = new PrismaClient();
const E2E_TAG = `e2e-${Date.now()}`;
const TEST_PASS = "E2eStrongPass#2026!";

let contribEmail = "";
let editorEmail = "";
let adminEmail = "";
let createdUserIds: string[] = [];

test.beforeAll(async () => {
  await prisma.rateLimitEntry.deleteMany();
  const [contribRole, editorRole, adminRole] = await Promise.all([
    prisma.role.findUniqueOrThrow({ where: { key: "contributor" } }),
    prisma.role.findUniqueOrThrow({ where: { key: "editor" } }),
    prisma.role.findUniqueOrThrow({ where: { key: "super_admin" } }),
  ]);

  const passwordHash = await hashPassword(TEST_PASS);
  contribEmail = `${E2E_TAG}-contrib@test.local`;
  editorEmail = `${E2E_TAG}-editor@test.local`;
  adminEmail = `${E2E_TAG}-admin@test.local`;

  const [u1, u2, u3] = await Promise.all([
    prisma.user.create({
      data: { name: "E2E Contributor", email: contribEmail, passwordHash, roleId: contribRole.id },
    }),
    prisma.user.create({
      data: { name: "E2E Editor", email: editorEmail, passwordHash, roleId: editorRole.id },
    }),
    prisma.user.create({
      data: { name: "E2E SuperAdmin", email: adminEmail, passwordHash, roleId: adminRole.id },
    }),
  ]);
  createdUserIds = [u1.id, u2.id, u3.id];
});

test.afterAll(async () => {
  await prisma.news.deleteMany({ where: { title: { contains: E2E_TAG } } });
  await prisma.announcement.deleteMany({ where: { title: { contains: E2E_TAG } } });
  await prisma.aspiration.deleteMany({ where: { subject: { contains: E2E_TAG } } });
  await prisma.mediaAsset.deleteMany({ where: { originalName: { contains: E2E_TAG } } });
  await prisma.auditLog.deleteMany({
    where: { actorEmail: { in: [contribEmail, editorEmail, adminEmail] } },
  });
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
});

test.describe("Public Website & Responsive Verification", () => {
  test("renders homepage with verified school identity and zero horizontal overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "SMP Negeri 2 Juwangi", level: 1 }),
    ).toBeVisible();
    await expect(page.getByText("20308482").first()).toBeVisible();
    await expect(page.getByText("Lorem ipsum")).toHaveCount(0);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });

  test("navigates public routes and shows professional 404 page", async ({ page }) => {
    const routes = [
      "/profil",
      "/profil/identitas",
      "/guru",
      "/akademik",
      "/program",
      "/kesiswaan",
      "/prestasi",
      "/berita",
      "/pengumuman",
      "/agenda",
      "/galeri",
      "/ppdb",
      "/unduhan",
      "/faq",
      "/kontak",
      "/kebijakan-privasi",
      "/ketentuan-penggunaan",
      "/aksesibilitas",
    ];

    for (const route of routes) {
      const res = await page.goto(route);
      expect(res?.status()).toBeLessThan(400);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(hasOverflow, `Overflow detected on ${route}`).toBe(false);
    }

    const notFoundRes = await page.goto("/halaman-yang-tidak-ada-xyz");
    expect(notFoundRes?.status()).toBe(404);
    await expect(page.getByText("404")).toBeVisible();
  });

  test("submits public aspiration form with privacy consent", async ({ page }) => {
    await page.goto("/aspirasi");
    await page.fill("#asp-subject", `Masukan ${E2E_TAG}`);
    await page.fill(
      "#asp-message",
      `Pesan uji coba sistem aspirasi sekolah (${E2E_TAG}).`,
    );
    await page.check('input[type="checkbox"]');
    await page.click('button[type="submit"]');

    await expect(page.getByText("Aspirasi Berhasil Dikirim")).toBeVisible();
    await expect(page.getByText(/ASP-\d{8}-/)).toBeVisible();
  });
});

test.describe("CMS Authentication, RBAC & Full Editorial Workflow", () => {
  test("blocks unauthenticated access to admin dashboard and APIs", async ({
    page,
    request,
  }) => {
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);

    const apiRes = await request.get("/api/admin/users");
    expect(apiRes.status()).toBe(401);

    const aspRes = await request.get("/api/admin/aspirations");
    expect(aspRes.status()).toBe(401);
  });

  test("executes multi-role news workflow, media upload, and public visibility", async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const newsTitle = `Berita Uji Alur ${E2E_TAG}`;

    // 1. Contributor creates & submits draft, fails trying to publish directly
    const contribCtx = await browser.newContext();
    const contribPage = await contribCtx.newPage();
    await contribPage.goto("/admin/login");
    await contribPage.fill("#login-email", contribEmail);
    await contribPage.fill("#login-password", TEST_PASS);
    await contribPage.click('button[type="submit"]');
    await expect(contribPage).toHaveURL(/\/admin\/dashboard/);

    await contribPage.goto("/admin/berita");
    await expect(contribPage.getByText("Memuat daftar berita...")).toHaveCount(0);
    await contribPage.click('button:has-text("Tulis Berita Baru")');
    await expect(contribPage.locator("#news-cat option").first()).toBeAttached();
    await contribPage.fill("#news-title", newsTitle);
    await contribPage.fill("#news-excerpt", `Ringkasan resmi ${E2E_TAG} untuk verifikasi.`);
    await contribPage.fill("#news-body", `<p>Konten berita resmi ${E2E_TAG} yang terverifikasi.</p>`);
    await contribPage.click('button:has-text("Simpan Draft")');
    await expect(contribPage.getByText(newsTitle)).toBeVisible();

    // Submit for editorial review
    const articleCard = contribPage.locator("article", { hasText: newsTitle });
    await articleCard.locator('button:has-text("Kirim untuk Pemeriksaan")').click();
    await expect(articleCard.getByText("Menunggu Pemeriksaan")).toBeVisible();

    // Verify server-side RBAC forbids contributor from publishing directly
    const newsListJson = await contribPage.evaluate(async () => {
      const r = await fetch("/api/admin/news");
      return r.json();
    });
    const createdItem = newsListJson.data.items.find(
      (i: { title: string }) => i.title === newsTitle,
    );
    expect(createdItem).toBeTruthy();

    const forbiddenPublish = await contribPage.evaluate(async (id: string) => {
      const r = await fetch(`/api/admin/news/${id}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published" }),
      });
      return r.status;
    }, createdItem.id);
    expect(forbiddenPublish).toBe(403);
    await contribCtx.close();

    // 2. Editor reviews -> requests revision -> Contributor resubmits -> Editor approves
    const editorCtx = await browser.newContext();
    const editorPage = await editorCtx.newPage();
    await editorPage.goto("/admin/login");
    await editorPage.fill("#login-email", editorEmail);
    await editorPage.fill("#login-password", TEST_PASS);
    await editorPage.click('button[type="submit"]');
    await expect(editorPage).toHaveURL(/\/admin\/dashboard/);

    await editorPage.goto("/admin/berita");
    const editorCard = editorPage.locator("article", { hasText: newsTitle });
    await editorPage.fill("#wf-notes", "Mohon tambahkan detail tempat kegiatan.");
    await editorCard.locator('button:has-text("Kembalikan untuk Revisi")').click();
    await expect(editorCard.getByText("Perlu Revisi")).toBeVisible();

    // Resubmit as contributor via same API or re-login, then approve as editor
    const contribCtx2 = await browser.newContext();
    const contribPage2 = await contribCtx2.newPage();
    await contribPage2.goto("/admin/login");
    await contribPage2.fill("#login-email", contribEmail);
    await contribPage2.fill("#login-password", TEST_PASS);
    await contribPage2.click('button[type="submit"]');
    await expect(contribPage2).toHaveURL(/\/admin\/dashboard/);
    await contribPage2.goto("/admin/berita");
    await expect(contribPage2.getByText("Memuat daftar berita...")).toHaveCount(0);
    const card2 = contribPage2.locator("article", { hasText: newsTitle });
    await expect(card2).toBeVisible();
    await card2.locator('button:has-text("Kirim untuk Pemeriksaan")').click();
    await expect(card2.getByText("Menunggu Pemeriksaan")).toBeVisible();
    await contribCtx2.close();

    await editorPage.reload();
    await editorPage
      .locator("article", { hasText: newsTitle })
      .locator('button:has-text("Setujui Konten")')
      .click();
    await expect(
      editorPage.locator("article", { hasText: newsTitle }).getByText("Disetujui"),
    ).toBeVisible();
    await editorCtx.close();

    // 3. Super Admin publishes news & uploads media & checks public visibility
    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    await adminPage.goto("/admin/login");
    await adminPage.fill("#login-email", adminEmail);
    await adminPage.fill("#login-password", TEST_PASS);
    await adminPage.click('button[type="submit"]');
    await expect(adminPage).toHaveURL(/\/admin\/dashboard/);

    await adminPage.goto("/admin/berita");
    const adminCard = adminPage.locator("article", { hasText: newsTitle });
    await adminCard.locator('button:has-text("Terbitkan Sekarang")').click();
    await expect(adminCard.getByText("Terbit")).toBeVisible();

    // Verify published news appears on public /berita and detail page
    await adminPage.goto("/berita");
    await expect(adminPage.getByText(newsTitle)).toBeVisible();
    await adminPage.getByRole("link", { name: newsTitle }).first().click();
    await expect(adminPage.getByRole("heading", { name: newsTitle })).toBeVisible();

    // Verify private media upload protection
    const uploadStatus = await adminPage.evaluate(async (tag: string) => {
      const pngBytes = new Uint8Array([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
        0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      ]);
      const fd = new FormData();
      fd.append("files", new Blob([pngBytes], { type: "image/png" }), `${tag}.png`);
      fd.append("visibility", "private");
      const r = await fetch("/api/admin/media", { method: "POST", body: fd });
      return r.json();
    }, E2E_TAG);
    expect(uploadStatus.ok).toBe(true);
    const uploadedId = uploadStatus.data.items[0].id;

    const anonCtx = await browser.newContext();
    const anonPage = await anonCtx.newPage();
    const privateFetchRes = await anonPage.request.get(`/api/media/${uploadedId}`);
    expect(privateFetchRes.status()).toBe(403);
    await anonCtx.close();
    await adminCtx.close();
  });
});
