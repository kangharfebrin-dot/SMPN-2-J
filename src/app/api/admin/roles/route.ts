import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { recordAuditLog } from "@/lib/audit/audit-log";

const UpdateRolePermsSchema = z.object({
  roleId: z.string().uuid(),
  permissionKeys: z.array(z.string().min(1)),
});

export async function GET() {
  try {
    const guard = await guardAdminRead("roles.manage");
    if (!guard.ok) return guard.response;

    const [roles, permissions] = await Promise.all([
      prisma.role.findMany({
        orderBy: { key: "asc" },
        include: {
          permissions: { include: { permission: true } },
          _count: { select: { users: true } },
        },
      }),
      prisma.permission.findMany({
        orderBy: [{ module: "asc" }, { key: "asc" }],
      }),
    ]);

    return okResponse({
      roles: roles.map((r) => ({
        id: r.id,
        key: r.key,
        name: r.name,
        description: r.description,
        userCount: r._count.users,
        permissionKeys: r.permissions.map((p) => p.permission.key),
      })),
      permissions,
    });
  } catch (err) {
    return handleApiError(err, "admin.roles.list");
  }
}

export async function PUT(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "roles.manage");
    if (!guard.ok) return guard.response;

    const { roleId, permissionKeys } = UpdateRolePermsSchema.parse(await request.json());

    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) return errorResponse("Role tidak ditemukan.", 404);

    if (role.key === "super_admin") {
      const protectedKeys = ["roles.manage", "users.manage", "settings.manage"];
      const missing = protectedKeys.filter((k) => !permissionKeys.includes(k));
      if (missing.length > 0) {
        return errorResponse(
          "Role Super Admin wajib mempertahankan izin manajemen role, pengguna, dan pengaturan.",
          400,
        );
      }
    }

    const perms = await prisma.permission.findMany({
      where: { key: { in: permissionKeys } },
    });

    await prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId } });
      if (perms.length > 0) {
        await tx.rolePermission.createMany({
          data: perms.map((p) => ({ roleId, permissionId: p.id })),
        });
      }
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "role.permissions_updated",
      entityType: "role",
      entityId: roleId,
      summary: `Memperbarui ${perms.length} izin untuk role ${role.key}.`,
    });

    return okResponse({ updated: true, count: perms.length });
  } catch (err) {
    return handleApiError(err, "admin.roles.update");
  }
}
