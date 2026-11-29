import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";

/**
 * Non-destructive restore verification test:
 * 1. Finds the latest backup folder in BACKUP_DIR.
 * 2. Verifies SHA-256 integrity of database-snapshot.json against manifest.json.
 * 3. Spins up an isolated in-memory PGlite database, applies the real Prisma SQL migration(s),
 *    restores key tables from the snapshot, and verifies record counts match the manifest!
 */
async function verifyRestore() {
  const backupRoot = path.resolve(process.env.BACKUP_DIR || "./backups");
  if (!fs.existsSync(backupRoot)) {
    throw new Error(`Direktori backup belum ada: ${backupRoot}`);
  }

  const dirs = fs
    .readdirSync(backupRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("backup-"))
    .map((d) => d.name)
    .sort()
    .reverse();

  const latest = dirs[0];
  if (!latest) {
    throw new Error("Belum ada folder backup untuk diuji.");
  }

  const targetDir = path.join(backupRoot, latest);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(targetDir, "manifest.json"), "utf8"),
  ) as {
    databaseSnapshotSha256: string;
    recordCounts: Record<string, number>;
  };

  const rawSnapshot = fs.readFileSync(
    path.join(targetDir, "database-snapshot.json"),
    "utf8",
  );
  const actualSha = createHash("sha256").update(rawSnapshot).digest("hex");
  if (actualSha !== manifest.databaseSnapshotSha256) {
    throw new Error("Checksum SHA-256 snapshot tidak cocok dengan manifest!");
  }

  const snapshot = JSON.parse(rawSnapshot) as {
    tables: {
      roles: Array<{ id: string; key: string; name: string; description: string; isSystem: boolean }>;
      newsCategories: Array<{ id: string; name: string; slug: string; description: string | null; sortOrder: number }>;
      pages: Array<{ id: string; slug: string; title: string; sectionGroup: string; bodyHtml: string; status: string }>;
      siteSettings: Array<{ id: string; key: string; data: unknown }>;
    };
  };

  // Apply migrations to an isolated in-memory PGlite test database
  const testDb = new PGlite();
  await testDb.waitReady;

  const migrationsDir = path.resolve("./prisma/migrations");
  const migrationFolders = fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const folder of migrationFolders) {
    const sqlPath = path.join(migrationsDir, folder, "migration.sql");
    if (fs.existsSync(sqlPath)) {
      const sql = fs.readFileSync(sqlPath, "utf8");
      await testDb.exec(sql);
    }
  }

  for (const role of snapshot.tables.roles) {
    await testDb.query(
      `INSERT INTO "Role" ("id", "key", "name", "description", "isSystem", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [role.id, role.key, role.name, role.description, role.isSystem],
    );
  }

  for (const cat of snapshot.tables.newsCategories) {
    await testDb.query(
      `INSERT INTO "NewsCategory" ("id", "name", "slug", "description", "sortOrder") VALUES ($1, $2, $3, $4, $5)`,
      [cat.id, cat.name, cat.slug, cat.description, cat.sortOrder],
    );
  }

  for (const page of snapshot.tables.pages) {
    await testDb.query(
      `INSERT INTO "Page" ("id", "slug", "title", "sectionGroup", "bodyHtml", "status", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6::"ContentStatus", NOW(), NOW())`,
      [page.id, page.slug, page.title, page.sectionGroup, page.bodyHtml, page.status],
    );
  }

  for (const setting of snapshot.tables.siteSettings) {
    await testDb.query(
      `INSERT INTO "SiteSetting" ("id", "key", "data", "updatedAt") VALUES ($1, $2, $3::jsonb, NOW())`,
      [setting.id, setting.key, JSON.stringify(setting.data)],
    );
  }

  const roleCount = await testDb.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "Role"`);
  const catCount = await testDb.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "NewsCategory"`);
  const pageCount = await testDb.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "Page"`);
  const settingCount = await testDb.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "SiteSetting"`);

  const checks = [
    ["roles", Number(roleCount.rows[0]?.count ?? 0), manifest.recordCounts.roles],
    ["newsCategories", Number(catCount.rows[0]?.count ?? 0), manifest.recordCounts.newsCategories],
    ["pages", Number(pageCount.rows[0]?.count ?? 0), manifest.recordCounts.pages],
    ["siteSettings", Number(settingCount.rows[0]?.count ?? 0), manifest.recordCounts.siteSettings],
  ] as const;

  for (const [name, restored, expected] of checks) {
    if (restored !== expected) {
      throw new Error(`Jumlah data pulih ${name} (${restored}) != manifest (${expected})`);
    }
  }

  await testDb.close();
  console.log(`[verify-restore] PASS: Backup ${latest} terverifikasi checksum & dipulihkan ke DB uji terisolasi.`);
}

verifyRestore().catch((err) => {
  console.error("[verify-restore] FAIL:", err);
  process.exit(1);
});
