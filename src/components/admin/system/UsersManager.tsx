"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, UserPlus, UserX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import { apiRequest } from "@/lib/http/client";

interface UserRow {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  lastLoginAt: string | null;
  lockedUntil: string | null;
  role: { id: string; key: string; name: string };
}

interface RoleSummary {
  id: string;
  key: string;
  name: string;
}

export function UsersManager({
  currentUserRole,
  permissions,
}: {
  currentUserRole: string;
  permissions: string[];
}) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [issuedToken, setIssuedToken] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleKey, setRoleKey] = useState("contributor");

  const canManage = permissions.includes("users.manage");

  const load = useCallback(async () => {
    const res = await apiRequest<{ items: UserRow[]; roles: RoleSummary[] }>(
      "/api/admin/users",
    );
    if (res.ok) {
      setUsers(res.data.items);
      setRoles(res.data.roles);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ items: UserRow[]; roles: RoleSummary[] }>("/api/admin/users").then(
      (res) => {
        if (active && res.ok) {
          setUsers(res.data.items);
          setRoles(res.data.roles);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await apiRequest<{ email: string }>("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, roleKey, isActive: true }),
    });
    if (!res.ok) {
      setError(res.error || "Gagal membuat akun.");
      return;
    }
    setSuccess(`Akun ${res.data.email} berhasil dibuat.`);
    setOpen(false);
    setName("");
    setEmail("");
    setPassword("");
    load();
  }

  async function patchUser(id: string, body: Record<string, unknown>, label: string) {
    setError(null);
    setIssuedToken(null);
    const res = await apiRequest<{ oneTimeResetToken?: string }>(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setError(res.error || "Aksi gagal.");
      return;
    }
    if (res.data.oneTimeResetToken) {
      setIssuedToken(res.data.oneTimeResetToken);
    }
    setSuccess(label);
    load();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Pengguna"
        description="Kelola akun pengelola CMS, status aktif, pencabutan sesi, dan token reset satu kali."
        actions={
          canManage ? (
            <Button onClick={() => setOpen(true)}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Pengguna</span>
            </Button>
          ) : undefined
        }
      />
      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError(null);
          setSuccess(null);
        }}
      />
      {issuedToken && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <p className="font-bold">Token Reset Kata Sandi Satu Kali (berlaku 30 menit):</p>
          <p className="mt-1 select-all break-all rounded border border-amber-200 bg-white p-2 font-mono">
            {issuedToken}
          </p>
          <p className="mt-1">
            Serahkan token ini secara aman kepada pemilik akun untuk digunakan di{" "}
            <code>/admin/reset-password</code>.
          </p>
        </div>
      )}
      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={u.isActive ? "success" : "danger"}>
                  {u.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
                <Badge tone="info">{u.role.name}</Badge>
                {u.lockedUntil && new Date(u.lockedUntil) > new Date() && (
                  <Badge tone="warning">Terkunci Sementara</Badge>
                )}
              </div>
              <p className="mt-1 font-bold text-ink">{u.name}</p>
              <p className="text-xs text-ink-muted">{u.email}</p>
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchUser(
                      u.id,
                      { isActive: !u.isActive },
                      "Status pengguna diperbarui.",
                    )
                  }
                >
                  {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchUser(u.id, { revokeSessions: true }, "Seluruh sesi pengguna dicabut.")
                  }
                >
                  <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cabut Sesi</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchUser(u.id, { generateResetToken: true }, "Token reset diterbitkan.")
                  }
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Token Reset</span>
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">Tambah Pengguna Baru</h2>
            <form onSubmit={createUser} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Lengkap</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Role</label>
                <select
                  value={roleKey}
                  onChange={(e) => setRoleKey(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                >
                  {roles
                    .filter((r) => currentUserRole === "super_admin" || r.key !== "super_admin")
                    .map((r) => (
                      <option key={r.id} value={r.key}>
                        {r.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Kata Sandi Awal (min. 12 karakter kompleks)
                </label>
                <input
                  type="password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">Buat Akun</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
