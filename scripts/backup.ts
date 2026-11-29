import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function runBackup() {
  const backupRoot = path.resolve(process.env.BACKUP_DIR || "./backups");
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./storage/uploads");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const targetDir = path.join(backupRoot, `backup-${timestamp}`);

  fs.mkdirSync(targetDir, { recursive: true });

  const [
    roles,
    permissions,
    rolePermissions,
    siteSettings,
    pages,
    newsCategories,
    news,
    announcements,
    events,
    teachers,
    programs,
    extracurriculars,
    achievements,
    galleryAlbums,
    galleryItems,
    mediaAssets,
    documents,
    faqs,
    ppdbInfo,
    revisions,
  ] = await Promise.all([
    prisma.role.findMany(),
    prisma.permission.findMany(),
    prisma.rolePermission.findMany(),
    prisma.siteSetting.findMany(),
    prisma.page.findMany(),
    prisma.newsCategory.findMany(),
    prisma.news.findMany(),
    prisma.announcement.findMany(),
    prisma.event.findMany(),
    prisma.teacherProfile.findMany(),
    prisma.program.findMany(),
    prisma.extracurricular.findMany(),
    prisma.achievement.findMany(),
    prisma.galleryAlbum.findMany(),
    prisma.galleryItem.findMany(),
    prisma.mediaAsset.findMany(),
    prisma.document.findMany(),
    prisma.faq.findMany(),
    prisma.ppdbInfo.findMany(),
    prisma.contentRevision.findMany(),
  ]);

  const dbPayload = {
    version: "1.0",
    createdAt: new Date().toISOString(),
    tables: {
      roles,
      permissions,
      rolePermissions,
      siteSettings,
      pages,
      newsCategories,
      news,
      announcements,
      events,
      teachers,
      programs,
      extracurriculars,
      achievements,
      galleryAlbums,
      galleryItems,
      mediaAssets,
      documents,
      faqs,
      ppdbInfo,
      revisions,
    },
  };

  const jsonContent = JSON.stringify(dbPayload, null, 2);
  const dbDumpPath = path.join(targetDir, "database-snapshot.json");
  fs.writeFileSync(dbDumpPath, jsonContent, "utf8");

  const sha256 = createHash("sha256").update(jsonContent).digest("hex");

  let copiedMediaCount = 0;
  const mediaTargetDir = path.join(targetDir, "uploads");
  if (fs.existsSync(uploadDir)) {
    fs.cpSync(uploadDir, mediaTargetDir, { recursive: true });
    const countFiles = (dir: string): number => {
      let total = 0;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        total += entry.isDirectory() ? countFiles(full) : 1;
      }
      return total;
    };
    copiedMediaCount = countFiles(mediaTargetDir);
  }

  const manifest = {
    createdAt: dbPayload.createdAt,
    databaseSnapshotSha256: sha256,
    copiedMediaCount,
    recordCounts: Object.fromEntries(
      Object.entries(dbPayload.tables).map(([k, v]) => [k, v.length]),
    ),
  };

  fs.writeFileSync(
    path.join(targetDir, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf8",
  );

  // Enforce simple local retention: keep last 7 backups
  const existingBackups = fs
    .readdirSync(backupRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("backup-"))
    .map((d) => d.name)
    .sort()
    .reverse();

  for (const oldDir of existingBackups.slice(7)) {
    fs.rmSync(path.join(backupRoot, oldDir), { recursive: true, force: true });
  }

  console.log(`[backup] Backup selesai di: ${targetDir}`);
  console.log(`[backup] SHA-256 snapshot: ${sha256}`);
  console.log(`[backup] Media tersalin: ${copiedMediaCount} file`);
}

runBackup()
  .catch((err) => {
    console.error("[backup] Gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
