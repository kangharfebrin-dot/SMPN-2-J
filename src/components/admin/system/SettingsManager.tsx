"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import type { SchoolProfileConfig } from "@/lib/content/canonical-school";
import { apiRequest } from "@/lib/http/client";

export function SettingsManager({ canBackup }: { canBackup: boolean }) {
  const [profile, setProfile] = useState<SchoolProfileConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<SchoolProfileConfig>("/api/admin/settings").then((res) => {
      if (res.ok) setProfile(res.data);
    });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await apiRequest("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) {
        setError(res.error || "Gagal menyimpan pengaturan.");
        return;
      }
      setSuccess("Pengaturan profil resmi sekolah diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return <div className="p-8 text-sm text-ink-muted">Memuat pengaturan...</div>;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pengaturan Website & Profil Sekolah"
        description="Sumber kebenaran data sekolah di aplikasi. Hanya isi bidang yang telah dikonfirmasi pihak sekolah."
        actions={
          canBackup ? (
            <a
              href="/api/admin/backup"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-brand-50"
            >
              <Download className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <span>Unduh Snapshot Backup JSON</span>
            </a>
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

      <form
        onSubmit={save}
        className="space-y-6 rounded-2xl border border-border bg-white p-6 shadow-2xs"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Email Referensi Sekolah
            </label>
            <input
              type="email"
              value={profile.contact.email ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  contact: { ...profile.contact, email: e.target.value || null },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
            <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={profile.contact.emailPublicationApproved}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    contact: {
                      ...profile.contact,
                      emailPublicationApproved: e.target.checked,
                    },
                  })
                }
                className="accent-brand-700"
              />
              <span>Setujui tampilkan email ini di website publik</span>
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Nomor Telepon Resmi (kosongkan jika belum ada)
            </label>
            <input
              value={profile.contact.phone ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  contact: { ...profile.contact, phone: e.target.value || null },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Nama Kepala Sekolah (opsional)
            </label>
            <input
              value={profile.leadership.principalName ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  leadership: {
                    ...profile.leadership,
                    principalName: e.target.value || null,
                  },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Jam Layanan Resmi</label>
            <input
              value={profile.contact.serviceHours ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  contact: { ...profile.contact, serviceHours: e.target.value || null },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            Sambutan Kepala Sekolah
          </label>
          <textarea
            rows={3}
            value={profile.leadership.principalWelcome ?? ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                leadership: {
                  ...profile.leadership,
                  principalWelcome: e.target.value || null,
                },
              })
            }
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Visi Sekolah</label>
            <textarea
              rows={2}
              value={profile.academic.vision ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  academic: { ...profile.academic, vision: e.target.value || null },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Misi Sekolah (satu per baris)
            </label>
            <textarea
              rows={3}
              value={profile.academic.mission.join("\n")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  academic: {
                    ...profile.academic,
                    mission: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Penanggung Jawab Website
            </label>
            <input
              value={profile.governance.websiteOwner ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  governance: {
                    ...profile.governance,
                    websiteOwner: e.target.value || null,
                  },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Penyetuju Konten</label>
            <input
              value={profile.governance.contentApprover ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  governance: {
                    ...profile.governance,
                    contentApprover: e.target.value || null,
                  },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Kontak Privasi</label>
            <input
              value={profile.governance.privacyContact ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  governance: {
                    ...profile.governance,
                    privacyContact: e.target.value || null,
                  },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        </div>

        <Button type="submit" loading={saving}>
          Simpan Pengaturan
        </Button>
      </form>
    </div>
  );
}
