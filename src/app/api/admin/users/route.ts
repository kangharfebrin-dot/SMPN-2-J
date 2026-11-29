import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { CreateUserSchema } from "@/lib/validation/schemas";
import { hashPassword, validatePasswordStrength } from "@/lib/security/crypto";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("users.read");
    if (!guard.ok) return guard.response;

    const [users, roles] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          lastLoginAt: true,
          lockedUntil: true,
          createdAt: true,
          role: { select: { id: true, key: true, name: true } },
        },
      }),
      prisma.role.findMany({
        orderBy: { key: "asc" },
        select: { id: true, key: true, name: true, description: true },
      }),
    ]);

    return okResponse({ items: users, roles });
  } catch (err) {
    return handleApiError(err, "admin.users.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "users.manage");
    if (!guard.ok) return guard.response;

    const parsed = CreateUserSchema.parse(await request.json());

    if (
      parsed.roleKey === "super_admin" &&
      guard.session.user.roleKey !== "super_admin"
    ) {
      return errorResponse(
        "Hanya Super Admin yang dapat membuat akun Super Admin.",
        403,
      );
    }

    const strength = validatePasswordStrength(parsed.password);
    if (!strength.valid) {
      return errorResponse(strength.errors.join(" "), 400);
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.email } });
    if (existing) {
      return errorResponse("Email sudah terdaftar.", 409);
    }

    const role = await prisma.role.findUnique({ where: { key: parsed.roleKey } });
    if (!role) return errorResponse("Role tidak ditemukan.", 400);

    const passwordHash = await hashPassword(parsed.password);
    const created = await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        passwordHash,
        roleId: role.id,
        isActive: parsed.isActive,
      },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        role: { select: { id: true, key: true, name: true } },
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "user.created",
      entityType: "user",
      entityId: created.id,
      summary: `Membuat akun ${created.email} dengan role ${role.key}.`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.users.create");
  }
}
