"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, KeyRound, ShieldAlert, Trash2, UserPlus, UserX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import type { SchoolProfileConfig } from "@/lib/content/canonical-school";
import { formatDateId } from "@/lib/utils/date";

/* ============================================================================
 * 1. PPDB MANAGER
 * ========================================================================== */
export function PpdbManager() {
  const [academicYear, setAcademicYear] = useState("");
  const [isActivePeriod, setIsActivePeriod] = useState(false);
  const [overviewHtml, setOverviewHtml] = useState("");
  const [requirementsText, setRequirementsText] = useState("");
  const [requiredDocsText, setRequiredDocsText] = useState("");
  const [scheduleText, setScheduleText] = useState("");
  const [flowText, setFlowText] = useState("");
  const [officialInfoUrl, setOfficialInfoUrl] = useState("");
  const [officialRegistrationUrl, setOfficialRegistrationUrl] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/ppdb")
      .then((r) => r.json())
      .then((j) => {
        if (!j.ok || !j.data) return;
        const d = j.data;
        setAcademicYear(d.academicYear ?? "");
        setIsActivePeriod(Boolean(d.isActivePeriod));
        setOverviewHtml(d.overviewHtml ?? "");
        setRequirementsText(Array.isArray(d.requirementsJson) ? d.requirementsJson.join("\n") : "");
        setRequiredDocsText(Array.isArray(d.requiredDocumentsJson) ? d.requiredDocumentsJson.join("\n") : "");
        setScheduleText(
          Array.isArray(d.scheduleJson)
            ? d.scheduleJson
                .map((s: { stage: string; dateRange: string; note?: string }) =>
                  `${s.stage} | ${s.dateRange}${s.note ? ` | ${s.note}` : ""}`,
                )
                .join("\n")
            : "",
        );
        setFlowText(
          Array.isArray(d.flowStepsJson)
            ? d.flowStepsJson
                .map((s: { title: string; description: string }) => `${s.title} | ${s.description}`)
                .join("\n")
            : "",
        );
        setOfficialInfoUrl(d.officialInfoUrl ?? "");
        setOfficialRegistrationUrl(d.officialRegistrationUrl ?? "");
        setContactInfo(d.contactInfo ?? "");
        setStatus(d.status === "published" ? "published" : "draft");
      })
      .catch(() => setError("Gagal memuat konfigurasi PPDB."));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const scheduleJson = scheduleText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [stage = "", dateRange = "", note = ""] = line.split("|").map((p) => p.trim());
        return { stage, dateRange, note };
      })
      .filter((s) => s.stage && s.dateRange);

    const flowStepsJson = flowText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const [title = "", description = ""] = line.split("|").map((p) => p.trim());
        return { stepNumber: idx + 1, title, description: description || title };
      })
      .filter((s) => s.title);

    try {
      const res = await fetch("/api/admin/ppdb", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          academicYear: academicYear || null,
          isActivePeriod,
          overviewHtml: overviewHtml || null,
          requirementsJson: requirementsText.split("\n").map((s) => s.trim()).filter(Boolean),
          requiredDocumentsJson: requiredDocsText.split("\n").map((s) => s.trim()).filter(Boolean),
          scheduleJson,
          flowStepsJson,
          officialInfoUrl: officialInfoUrl || null,
          officialRegistrationUrl: officialRegistrationUrl || null,
          contactInfo: contactInfo || null,
          status,
        }),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        setError(j.error || "Gagal menyimpan PPDB.");
        return;
      }
      setSuccess("Informasi resmi PPDB berhasil disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Informasi PPDB"
        description="Isi hanya dengan ketentuan, jadwal, dan tautan pendaftaran resmi yang telah disahkan sekolah/pemerintah daerah."
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-2xs">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Tahun Ajaran (mis. 2026/2027)</label>
            <input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Status Publikasi</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as never)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
              <option value="draft">Draft (Sembunyikan di Publik)</option>
              <option value="published">Terbit (Tampilkan di /ppdb)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 pt-5 text-sm font-semibold">
            <input type="checkbox" checked={isActivePeriod} onChange={(e) => setIsActivePeriod(e.target.checked)} className="h-4 w-4 accent-brand-700" />
            <span>Periode Pendaftaran Sedang Aktif</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">URL Portal Pendaftaran Resmi Pemda</label>
            <input type="url" value={officialRegistrationUrl} onChange={(e) => setOfficialRegistrationUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">URL Informasi / Juknis Resmi</label>
            <input type="url" value={officialInfoUrl} onChange={(e) => setOfficialInfoUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Ketentuan Umum (HTML)</label>
          <textarea rows={4} value={overviewHtml} onChange={(e) => setOverviewHtml(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Persyaratan (satu per baris)</label>
            <textarea rows={4} value={requirementsText} onChange={(e) => setRequirementsText(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Dokumen yang Diperlukan (satu per baris)</label>
            <textarea rows={4} value={requiredDocsText} onChange={(e) => setRequiredDocsText(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Jadwal (format per baris: Tahap | Tanggal | Catatan)</label>
            <textarea rows={4} value={scheduleText} onChange={(e) => setScheduleText(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Alur Pendaftaran (format per baris: Judul | Deskripsi)</label>
            <textarea rows={4} value={flowText} onChange={(e) => setFlowText(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Kontak Bantuan Resmi PPDB</label>
          <textarea rows={2} value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
        </div>

        <Button type="submit" loading={saving}>Simpan Konfigurasi PPDB</Button>
      </form>
    </div>
  );
}

/* ============================================================================
 * 2. ASPIRASI MANAGER
 * ========================================================================== */
interface AspirationRow {
  id: string;
  trackingCode: string;
  senderName: string | null;
  senderRole: string | null;
  senderContact: string | null;
  category: string;
  subject: string;
  message: string;
  status: "new" | "in_review" | "responded" | "archived";
  internalNotes: string | null;
  anonymizedAt: string | null;
  createdAt: string;
}

export function AspirationsManager({ permissions }: { permissions: string[] }) {
  const [items, setItems] = useState<AspirationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const canManage = permissions.includes("aspirations.manage");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/aspirations");
    const j = await res.json();
    if (res.ok && j.ok) setItems(j.data.items);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/aspirations")
      .then((res) => res.json().then((j) => ({ ok: res.ok, j })))
      .then(({ ok, j }) => {
        if (active && ok && j.ok) setItems(j.data.items);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateAspiration(
    id: string,
    payload: { status: AspirationRow["status"]; internalNotes?: string; anonymize?: boolean },
  ) {
    setError(null);
    const res = await fetch(`/api/admin/aspirations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal memperbarui aspirasi.");
      return;
    }
    setSuccess("Status aspirasi diperbarui.");
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/aspirations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Aspirasi dihapus permanen sesuai kebijakan retensi.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kotak Masuk Aspirasi"
        description="Aspirasi publik bersifat rahasia internal. Gunakan tombol anonimisasi jika masa retensi identitas pengirim berakhir."
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
            Belum ada aspirasi masuk.
          </div>
        ) : (
          items.map((a) => (
            <div key={a.id} className="rounded-xl border border-border bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{a.trackingCode}</Badge>
                  <Badge tone={a.status === "new" ? "warning" : a.status === "responded" ? "success" : "neutral"}>
                    {a.status}
                  </Badge>
                  <span className="text-xs font-semibold text-brand-700">{a.category}</span>
                  {a.anonymizedAt && <Badge tone="neutral">Identitas Dianonimkan</Badge>}
                </div>
                <span className="text-xs text-ink-muted">
                  {formatDateId(a.createdAt, { withTime: true })}
                </span>
              </div>
              <h2 className="mt-2 font-bold text-ink">{a.subject}</h2>
              <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{a.message}</p>
              <p className="mt-2 text-xs text-ink-muted">
                Pengirim: {a.senderName || "Anonim"} ({a.senderRole || "-"}) • Kontak: {a.senderContact || "-"}
              </p>

              {canManage && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                  <Button size="sm" variant="outline" onClick={() => updateAspiration(a.id, { status: "in_review" })}>
                    Tandai Ditinjau
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => updateAspiration(a.id, { status: "responded" })}>
                    Tandai Ditindaklanjuti
                  </Button>
                  {!a.anonymizedAt && (
                    <Button size="sm" variant="outline" onClick={() => updateAspiration(a.id, { status: a.status, anonymize: true })}>
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anonimkan Pengirim</span>
                    </Button>
                  )}
                  <Button size="sm" variant="danger" onClick={() => remove(a.id)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. USERS MANAGER
 * ========================================================================== */
interface UserRow {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  lastLoginAt: string | null;
  lockedUntil: string | null;
  role: { id: string; key: string; name: string };
}

export function UsersManager({
  currentUserRole,
  permissions,
}: {
  currentUserRole: string;
  permissions: string[];
}) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<Array<{ id: string; key: string; name: string }>>([]);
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
    const res = await fetch("/api/admin/users");
    const j = await res.json();
    if (res.ok && j.ok) {
      setUsers(j.data.items);
      setRoles(j.data.roles);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then((res) => res.json().then((j) => ({ ok: res.ok, j })))
      .then(({ ok, j }) => {
        if (active && ok && j.ok) {
          setUsers(j.data.items);
          setRoles(j.data.roles);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, roleKey, isActive: true }),
    });
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal membuat akun.");
      return;
    }
    setSuccess(`Akun ${j.data.email} berhasil dibuat.`);
    setOpen(false);
    setName("");
    setEmail("");
    setPassword("");
    load();
  }

  async function patchUser(id: string, body: Record<string, unknown>, label: string) {
    setError(null);
    setIssuedToken(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Aksi gagal.");
      return;
    }
    if (j.data.oneTimeResetToken) {
      setIssuedToken(j.data.oneTimeResetToken);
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
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      {issuedToken && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <p className="font-bold">Token Reset Kata Sandi Satu Kali (berlaku 30 menit):</p>
          <p className="mt-1 font-mono break-all select-all bg-white p-2 rounded border border-amber-200">{issuedToken}</p>
          <p className="mt-1">Serahkan token ini secara aman kepada pemilik akun untuk digunakan di <code>/admin/reset-password</code>.</p>
        </div>
      )}
      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={u.isActive ? "success" : "danger"}>{u.isActive ? "Aktif" : "Nonaktif"}</Badge>
                <Badge tone="info">{u.role.name}</Badge>
                {u.lockedUntil && new Date(u.lockedUntil) > new Date() && <Badge tone="warning">Terkunci Sementara</Badge>}
              </div>
              <p className="mt-1 font-bold text-ink">{u.name}</p>
              <p className="text-xs text-ink-muted">{u.email}</p>
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => patchUser(u.id, { isActive: !u.isActive }, "Status pengguna diperbarui.")}>
                  {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => patchUser(u.id, { revokeSessions: true }, "Seluruh sesi pengguna dicabut.")}>
                  <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cabut Sesi</span>
                </Button>
                <Button size="sm" variant="outline" onClick={() => patchUser(u.id, { generateResetToken: true }, "Token reset diterbitkan.")}>
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Token Reset</span>
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">Tambah Pengguna Baru</h2>
            <form onSubmit={createUser} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Nama Lengkap</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-xs font-semibold">Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Role</label>
                <select value={roleKey} onChange={(e) => setRoleKey(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                  {roles
                    .filter((r) => currentUserRole === "super_admin" || r.key !== "super_admin")
                    .map((r) => (
                      <option key={r.id} value={r.key}>{r.name}</option>
                    ))}
                </select>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Kata Sandi Awal (min. 12 karakter kompleks)</label><input type="password" required minLength={12} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Buat Akun</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. ROLES & PERMISSIONS MANAGER
 * ========================================================================== */
export function RolesManager() {
  const [roles, setRoles] = useState<Array<{ id: string; key: string; name: string; description: string; userCount: number; permissionKeys: string[] }>>([]);
  const [perms, setPerms] = useState<Array<{ id: string; key: string; module: string; description: string }>>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/roles")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) {
          setRoles(j.data.roles);
          setPerms(j.data.permissions);
          if (j.data.roles[0]) {
            setSelectedRoleId(j.data.roles[0].id);
            setCheckedKeys(j.data.roles[0].permissionKeys);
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
    const res = await fetch("/api/admin/roles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleId: selectedRoleId, permissionKeys: checkedKeys }),
    });
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan izin role.");
      return;
    }
    setSuccess("Matriks izin role diperbarui.");
    setRoles((prev) => prev.map((r) => (r.id === selectedRoleId ? { ...r, permissionKeys: checkedKeys } : r)));
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Role dan Permission"
        description="Konfigurasi hak akses granular berbasis server untuk setiap peran pengelola."
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => selectRole(r.id)}
              className={`w-full rounded-xl border p-4 text-left ${
                selectedRoleId === r.id ? "border-brand-700 bg-brand-50" : "border-border bg-white"
              }`}
            >
              <p className="font-bold text-ink">{r.name}</p>
              <p className="text-xs text-ink-muted">{r.description}</p>
              <p className="mt-1 text-xs font-semibold text-brand-700">{r.permissionKeys.length} izin • {r.userCount} pengguna</p>
            </button>
          ))}
        </div>
        <div className="rounded-2xl border border-border bg-white p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ink">Daftar Izin</h2>
            <Button size="sm" onClick={savePermissions}>Simpan Perubahan</Button>
          </div>
          <div className="grid max-h-[60vh] gap-2 overflow-y-auto sm:grid-cols-2">
            {perms.map((p) => (
              <label key={p.id} className="flex items-start gap-2 rounded-lg border border-border p-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={checkedKeys.includes(p.key)}
                  onChange={(e) =>
                    setCheckedKeys((prev) =>
                      e.target.checked ? [...prev, p.key] : prev.filter((k) => k !== p.key),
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

/* ============================================================================
 * 5. AUDIT LOG VIEWER
 * ========================================================================== */
export function AuditLogsManager() {
  const [items, setItems] = useState<Array<{ id: string; actorEmail: string | null; action: string; entityType: string; summary: string; createdAt: string }>>([]);
  const [entityFilter, setEntityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams({ page: String(page) });
    if (entityFilter) sp.set("entityType", entityFilter);
    fetch(`/api/admin/audit-logs?${sp.toString()}`)
      .then((res) => res.json().then((j) => ({ ok: res.ok, j })))
      .then(({ ok, j }) => {
        if (active && ok && j.ok) {
          setItems(j.data.items);
          setTotalPages(j.data.totalPages);
        }
      });
    return () => {
      active = false;
    };
  }, [page, entityFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Log Aktivitas"
        description="Catatan autentikasi, perubahan status konten, unggahan media, dan pengelolaan akun."
      />
      <div className="rounded-xl border border-border bg-white p-4">
        <select
          value={entityFilter}
          onChange={(e) => { setPage(1); setEntityFilter(e.target.value); }}
          aria-label="Filter tipe entitas"
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">Semua Entitas</option>
          <option value="user">Pengguna / Autentikasi</option>
          <option value="news">Berita</option>
          <option value="page">Halaman</option>
          <option value="media">Media</option>
          <option value="aspiration">Aspirasi</option>
          <option value="site_setting">Pengaturan</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-surface text-ink-muted">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Pelaku</th>
              <th className="px-4 py-3">Aksi</th>
              <th className="px-4 py-3">Ringkasan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                  {formatDateId(log.createdAt, { withTime: true, shortMonth: true })}
                </td>
                <td className="px-4 py-3 font-medium text-ink">{log.actorEmail || "Sistem"}</td>
                <td className="px-4 py-3"><code className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">{log.action}</code></td>
                <td className="px-4 py-3 text-ink">{log.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Sebelumnya</Button>
          <span className="text-xs text-ink-muted">Halaman {page} dari {totalPages}</span>
          <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Berikutnya</Button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 6. SITE SETTINGS & BACKUP EXPORT
 * ========================================================================== */
export function SettingsManager({ canBackup }: { canBackup: boolean }) {
  const [profile, setProfile] = useState<SchoolProfileConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setProfile(j.data);
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        setError(j.error || "Gagal menyimpan pengaturan.");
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
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />

      <form onSubmit={save} className="space-y-6 rounded-2xl border border-border bg-white p-6 shadow-2xs">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Email Referensi Sekolah</label>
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
                    contact: { ...profile.contact, emailPublicationApproved: e.target.checked },
                  })
                }
                className="accent-brand-700"
              />
              <span>Setujui tampilkan email ini di website publik</span>
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Nomor Telepon Resmi (kosongkan jika belum ada)</label>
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
            <label className="mb-1 block text-xs font-semibold">Nama Kepala Sekolah (opsional)</label>
            <input
              value={profile.leadership.principalName ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  leadership: { ...profile.leadership, principalName: e.target.value || null },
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
          <label className="mb-1 block text-xs font-semibold">Sambutan Kepala Sekolah</label>
          <textarea
            rows={3}
            value={profile.leadership.principalWelcome ?? ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                leadership: { ...profile.leadership, principalWelcome: e.target.value || null },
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
            <label className="mb-1 block text-xs font-semibold">Misi Sekolah (satu per baris)</label>
            <textarea
              rows={3}
              value={profile.academic.mission.join("\n")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  academic: {
                    ...profile.academic,
                    mission: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                  },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Penanggung Jawab Website</label>
            <input
              value={profile.governance.websiteOwner ?? ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  governance: { ...profile.governance, websiteOwner: e.target.value || null },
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
                  governance: { ...profile.governance, contentApprover: e.target.value || null },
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
                  governance: { ...profile.governance, privacyContact: e.target.value || null },
                })
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        </div>

        <Button type="submit" loading={saving}>Simpan Pengaturan</Button>
      </form>
    </div>
  );
}

/* ============================================================================
 * 7. MY PROFILE & CHANGE PASSWORD
 * ========================================================================== */
export function MyProfileManager({ email, roleName }: { email: string; roleName: string }) {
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
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        setError(j.error || "Gagal mengganti kata sandi.");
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
      <AdminPageHeader title="Profil & Keamanan Akun" description={`${email} • ${roleName}`} />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-2xs">
        <h2 className="font-heading text-lg font-bold text-ink">Ubah Kata Sandi</h2>
        <div>
          <label htmlFor="cp-cur" className="mb-1 block text-xs font-semibold">Kata Sandi Saat Ini</label>
          <input id="cp-cur" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="cp-new" className="mb-1 block text-xs font-semibold">Kata Sandi Baru (min. 12 karakter, huruf besar/kecil, angka, simbol)</label>
          <input id="cp-new" type="password" required minLength={12} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
        </div>
        <Button type="submit" loading={saving}>Simpan Kata Sandi Baru</Button>
      </form>
    </div>
  );
}
