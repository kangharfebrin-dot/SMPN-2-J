import { PrismaClient } from "@prisma/client";
import { hashPassword, validatePasswordStrength } from "../src/lib/security/crypto";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim();
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.error(
      "[bootstrap-admin] Harap set BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, dan BOOTSTRAP_ADMIN_PASSWORD pada environment sekali pakai.",
    );
    process.exit(1);
  }

  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    console.error(
      "[bootstrap-admin] Kata sandi belum memenuhi kebijakan keamanan:\n- " +
        strength.errors.join("\n- "),
    );
    process.exit(1);
  }

  const superAdminRole = await prisma.role.findUnique({
    where: { key: "super_admin" },
  });

  if (!superAdminRole) {
    console.error(
      "[bootstrap-admin] Role 'super_admin' belum tersedia. Jalankan `npm run db:seed` terlebih dahulu.",
    );
    process.exit(1);
  }

  const existingSuperAdmin = await prisma.user.findFirst({
    where: { roleId: superAdminRole.id },
  });

  if (existingSuperAdmin && process.env.BOOTSTRAP_ALLOW_ADDITIONAL !== "true") {
    console.error(
      "[bootstrap-admin] Akun Super Admin sudah ada. Untuk keamanan, bootstrap tambahan membutuhkan BOOTSTRAP_ALLOW_ADDITIONAL=true.",
    );
    process.exit(1);
  }

  const existingByEmail = await prisma.user.findUnique({ where: { email } });
  if (existingByEmail) {
    console.error("[bootstrap-admin] Email tersebut sudah terdaftar di sistem.");
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      roleId: superAdminRole.id,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: created.id,
      actorEmail: created.email,
      action: "user.bootstrap_super_admin",
      entityType: "user",
      entityId: created.id,
      summary: `Bootstrap akun Super Admin awal (${created.email}) melalui skrip lokal.`,
    },
  });

  console.log(
    `[bootstrap-admin] Super Admin berhasil dibuat untuk ${created.email} (ID: ${created.id}). Segera hapus variabel BOOTSTRAP_ADMIN_PASSWORD dari lingkungan.`,
  );
}

main()
  .catch((err) => {
    console.error("[bootstrap-admin] Gagal:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
