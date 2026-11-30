"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import { apiRequest } from "@/lib/http/client";

interface RoleItem {
  id: string;
  key: string;
  name: string;
  description: string;
  userCount: number;
  permissionKeys: string[];
}

interface PermissionItem {
  id: string;
  key: string;
  module: string;
  description: string;
}

export function RolesManager() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [perms, setPerms] = useState<PermissionItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ roles: RoleItem[]; permissions: PermissionItem[] }>(
      "/api/admin/roles",
    ).then((res) => {
      if (res.ok) {
        setRoles(res.data.roles);
        setPerms(res.data.permissions);
        if (res.data.roles[0]) {
          setSelectedRoleId(res.data.roles[0].id);
          setCheckedKeys(res.data.roles[0].permissionKeys);
        }
      }
    });
  }, []);

  function selectRole(roleId: string) {
    setSelectedRoleId(roleId);
    const r = roles.find((x) => x.id === roleId);
    if (r) setCheckedKeys(r.permissionKeys);
  }

  async function savePermissions() {
    setError(null);
    setSuccess(null);
    const res = await apiRequest("/api/admin/roles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleId: selectedRoleId, permissionKeys: checkedKeys }),
    });
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan izin role.");
      return;
    }
    setSuccess("Matriks izin role diperbarui.");
    setRoles((prev) =>
      prev.map((r) =>
        r.id === selectedRoleId ? { ...r, permissionKeys: checkedKeys } : r,
      ),
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Role dan Permission"
        description="Konfigurasi hak akses granular berbasis server untuk setiap peran pengelola."
      />
      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError(null);
          setSuccess(null);
        }}
      />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => selectRole(r.id)}
              className={`w-full rounded-xl border p-4 text-left ${
                selectedRoleId === r.id
                  ? "border-brand-700 bg-brand-50"
                  : "border-border bg-white"
              }`}
            >
              <p className="font-bold text-ink">{r.name}</p>
              <p className="text-xs text-ink-muted">{r.description}</p>
              <p className="mt-1 text-xs font-semibold text-brand-700">
                {r.permissionKeys.length} izin • {r.userCount} pengguna
              </p>
            </button>
          ))}
        </div>
        <div className="rounded-2xl border border-border bg-white p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ink">Daftar Izin</h2>
            <Button size="sm" onClick={savePermissions}>
              Simpan Perubahan
            </Button>
          </div>
          <div className="grid max-h-[60vh] gap-2 overflow-y-auto sm:grid-cols-2">
            {perms.map((p) => (
              <label
                key={p.id}
                className="flex items-start gap-2 rounded-lg border border-border p-2.5 text-xs"
              >
                <input
                  type="checkbox"
                  checked={checkedKeys.includes(p.key)}
                  onChange={(e) =>
                    setCheckedKeys((prev) =>
                      e.target.checked
                        ? [...prev, p.key]
                        : prev.filter((k) => k !== p.key),
                    )
                  }
                  className="mt-0.5 accent-brand-700"
                />
                <span>
                  <strong className="block text-ink">{p.key}</strong>
                  <span className="text-ink-muted">{p.description}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
