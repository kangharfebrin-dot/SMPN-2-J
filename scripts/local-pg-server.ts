import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

async function main() {
  const port = Number(process.env.LOCAL_PG_PORT || 54329);
  const dataDir = path.resolve(process.env.LOCAL_PG_DATA_DIR || ".data/pgdata");
  fs.mkdirSync(path.dirname(dataDir), { recursive: true });

  const db = new PGlite(dataDir);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    host: "127.0.0.1",
    port,
    maxConnections: 100,
  });

  await server.start();
  console.log(
    `[local-pg] PostgreSQL (PGlite) berjalan di 127.0.0.1:${port} (data: ${dataDir})`,
  );

  const shutdown = async () => {
    console.log("\n[local-pg] Menutup koneksi PostgreSQL lokal...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[local-pg] Gagal menjalankan server:", err);
  process.exit(1);
});
