"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import { apiRequest } from "@/lib/http/client";

export function MyProfileManager({
  email,
  roleName,
}: {
  email: string;
  roleName: string;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await apiRequest("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        setError(res.error || "Gagal mengganti kata sandi.");
        return;
      }
      setSuccess("Kata sandi diperbarui. Seluruh sesi lain telah dicabut.");
      setCurrentPassword("");
      setNewPassword("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <AdminPageHeader
        title="Profil & Keamanan Akun"
        description={`${email} • ${roleName}`}
      />
      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError(null);
          setSuccess(null);
        }}
      />
      <form
        onSubmit={submit}
        className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-2xs"
      >
        <h2 className="font-heading text-lg font-bold text-ink">Ubah Kata Sandi</h2>
        <div>
          <label htmlFor="cp-cur" className="mb-1 block text-xs font-semibold">
            Kata Sandi Saat Ini
          </label>
          <input
            id="cp-cur"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cp-new" className="mb-1 block text-xs font-semibold">
            Kata Sandi Baru (min. 12 karakter, huruf besar/kecil, angka, simbol)
          </label>
          <input
            id="cp-new"
            type="password"
            required
            minLength={12}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <Button type="submit" loading={saving}>
          Simpan Kata Sandi Baru
        </Button>
      </form>
    </div>
  );
}
