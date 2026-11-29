"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import { formatBytes } from "@/lib/utils/slug";

interface MediaOption {
  id: string;
  originalName: string;
  altText: string;
  mediaType: string;
  visibility: string;
  consentVerified: boolean;
}

function useMediaOptions() {
  const [media, setMedia] = useState<MediaOption[]>([]);
  useEffect(() => {
    fetch("/api/admin/media?limit=50")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setMedia(j.data.items);
      })
      .catch(() => undefined);
  }, []);
  return media;
}

function useCollection<T>(endpoint: string): [T[], () => Promise<void>] {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    let active = true;
    fetch(endpoint)
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (active && ok && j.ok) setItems(j.data.items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [endpoint]);

  const reload = useCallback(async () => {
    const res = await fetch(endpoint);
    const j = await res.json();
    if (res.ok && j.ok) setItems(j.data.items);
  }, [endpoint]);

  return [items, reload];
}

/* ============================================================================
 * 1. GURU & TENAGA KEPENDIDIKAN
 * ========================================================================== */
interface TeacherRow {
  id: string;
  fullName: string;
  category: "pimpinan" | "guru" | "tenaga_kependidikan";
  positionTitle: string;
  subject: string | null;
  bio: string | null;
  photoMediaId: string | null;
  publicationApproved: boolean;
  sortOrder: number;
  status: "draft" | "published" | "archived";
}

export function GuruManager() {
  const [items, load] = useCollection<TeacherRow>("/api/admin/teachers");
  const media = useMediaOptions();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TeacherRow | null>(null);

  const [fullName, setFullName] = useState("");
  const [category, setCategory] = useState<TeacherRow["category"]>("guru");
  const [positionTitle, setPositionTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [bio, setBio] = useState("");
  const [photoMediaId, setPhotoMediaId] = useState("");
  const [publicationApproved, setPublicationApproved] = useState(false);
  const [status, setStatus] = useState<TeacherRow["status"]>("draft");

  function openForm(item?: TeacherRow) {
    setEditing(item ?? null);
    setFullName(item?.fullName ?? "");
    setCategory(item?.category ?? "guru");
    setPositionTitle(item?.positionTitle ?? "");
    setSubject(item?.subject ?? "");
    setBio(item?.bio ?? "");
    setPhotoMediaId(item?.photoMediaId ?? "");
    setPublicationApproved(item?.publicationApproved ?? false);
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/teachers/${editing.id}` : "/api/admin/teachers",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          category,
          positionTitle,
          subject: subject || null,
          bio: bio || null,
          photoMediaId: photoMediaId || null,
          publicationApproved,
          status,
        }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan data guru.");
      return;
    }
    setSuccess("Data guru/staf disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/teachers/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Data guru/staf dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Guru & Tenaga Kependidikan"
        description="Hanya profil dengan persetujuan publikasi dan status Terbit yang tampil di website publik."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Guru/Staf</span>
          </Button>
        }
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
            Belum ada data guru/staf yang ditambahkan.
          </div>
        ) : (
          items.map((t) => (
            <div key={t.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={t.status} />
                  <Badge tone={t.publicationApproved ? "success" : "warning"}>
                    {t.publicationApproved ? "Disetujui Publikasi" : "Belum Disetujui"}
                  </Badge>
                </div>
                <p className="mt-1.5 font-bold text-ink">{t.fullName}</p>
                <p className="text-sm text-ink-muted">
                  {t.positionTitle} {t.subject ? `• ${t.subject}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openForm(t)}>
                  <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(t.id)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">
              {editing ? "Edit Guru/Staf" : "Tambah Guru/Staf"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Lengkap & Gelar</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kategori</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as never)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                    <option value="pimpinan">Pimpinan</option>
                    <option value="guru">Guru</option>
                    <option value="tenaga_kependidikan">Tenaga Kependidikan</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Jabatan</label>
                  <input required value={positionTitle} onChange={(e) => setPositionTitle(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Mata Pelajaran (opsional)</label>
                  <input value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Foto (Media Publik)</label>
                  <select value={photoMediaId} onChange={(e) => setPhotoMediaId(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                    <option value="">Tanpa foto</option>
                    {media.filter((m) => m.mediaType === "image").map((m) => (
                      <option key={m.id} value={m.id}>{m.originalName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Profil Singkat (opsional)</label>
                <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={publicationApproved} onChange={(e) => setPublicationApproved(e.target.checked)} className="h-4 w-4 accent-brand-700" />
                  <span>Persetujuan publikasi dikonfirmasi</span>
                </label>
                <select value={status} onChange={(e) => setStatus(e.target.value as never)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                  <option value="draft">Draft</option>
                  <option value="published">Terbit</option>
                  <option value="archived">Diarsipkan</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                <Button type="submit">Simpan</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. PROGRAM SEKOLAH
 * ========================================================================== */
interface ProgramRow {
  id: string;
  name: string;
  category: string;
  summary: string;
  descriptionHtml: string;
  scheduleInfo: string | null;
  isFeatured: boolean;
  status: string;
}

export function ProgramsManager() {
  const [items, load] = useCollection<ProgramRow>("/api/admin/programs");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProgramRow | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Akademik");
  const [summary, setSummary] = useState("");
  const [descriptionHtml, setDescriptionHtml] = useState("<p></p>");
  const [scheduleInfo, setScheduleInfo] = useState("");
  const [status, setStatus] = useState("draft");

  function openForm(item?: ProgramRow) {
    setEditing(item ?? null);
    setName(item?.name ?? "");
    setCategory(item?.category ?? "Akademik");
    setSummary(item?.summary ?? "");
    setDescriptionHtml(item?.descriptionHtml ?? "<p></p>");
    setScheduleInfo(item?.scheduleInfo ?? "");
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/programs/${editing.id}` : "/api/admin/programs",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          summary,
          descriptionHtml,
          scheduleInfo: scheduleInfo || null,
          status,
        }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan program.");
      return;
    }
    setSuccess("Program sekolah disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/programs/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Program dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Program Sekolah"
        description="Kelola program pembelajaran dan pembiasaan resmi yang terverifikasi."
        actions={<Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" /><span>Tambah Program</span></Button>}
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">Belum ada program.</div>
        ) : items.map((p) => (
          <div key={p.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2"><StatusBadge status={p.status} /><Badge tone="info">{p.category}</Badge></div>
              <p className="mt-1 font-bold text-ink">{p.name}</p>
              <p className="text-sm text-ink-muted">{p.summary}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => openForm(p)}><Edit className="h-3.5 w-3.5" aria-hidden="true" /><span>Edit</span></Button>
              <Button size="sm" variant="danger" onClick={() => remove(p.id)}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">{editing ? "Edit Program" : "Program Baru"}</h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Nama Program</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs font-semibold">Kategori</label><input required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"><option value="draft">Draft</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select></div>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Ringkasan</label><textarea required rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-xs font-semibold">Penjelasan Lengkap (HTML)</label><textarea required rows={4} value={descriptionHtml} onChange={(e) => setDescriptionHtml(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs" /></div>
              <div><label className="mb-1 block text-xs font-semibold">Jadwal / Pelaksanaan (opsional)</label><input value={scheduleInfo} onChange={(e) => setScheduleInfo(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. EKSTRAKURIKULER
 * ========================================================================== */
interface ExtraRow {
  id: string;
  name: string;
  category: string;
  description: string;
  coachName: string | null;
  schedule: string | null;
  location: string | null;
  isActive: boolean;
  status: string;
}

export function ExtracurricularsManager() {
  const [items, load] = useCollection<ExtraRow>("/api/admin/extracurriculars");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ExtraRow | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Wajib / Pilihan");
  const [description, setDescription] = useState("");
  const [coachName, setCoachName] = useState("");
  const [schedule, setSchedule] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("draft");

  function openForm(item?: ExtraRow) {
    setEditing(item ?? null);
    setName(item?.name ?? "");
    setCategory(item?.category ?? "Pilihan");
    setDescription(item?.description ?? "");
    setCoachName(item?.coachName ?? "");
    setSchedule(item?.schedule ?? "");
    setLocation(item?.location ?? "");
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/extracurriculars/${editing.id}` : "/api/admin/extracurriculars",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          description,
          coachName: coachName || null,
          schedule: schedule || null,
          location: location || null,
          status,
        }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan.");
      return;
    }
    setSuccess("Data ekstrakurikuler disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/extracurriculars/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Ekstrakurikuler dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ekstrakurikuler"
        description="Kelola cabang ekstrakurikuler yang telah dikonfirmasi pembina dan jadwalnya."
        actions={<Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" /><span>Tambah Ekstrakurikuler</span></Button>}
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">Belum ada data ekstrakurikuler.</div>
        ) : items.map((e) => (
          <div key={e.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2"><StatusBadge status={e.status} /><Badge tone="info">{e.category}</Badge></div>
              <p className="mt-1 font-bold text-ink">{e.name}</p>
              <p className="text-sm text-ink-muted">{e.description}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => openForm(e)}><Edit className="h-3.5 w-3.5" aria-hidden="true" /><span>Edit</span></Button>
              <Button size="sm" variant="danger" onClick={() => remove(e.id)}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">{editing ? "Edit Ekstrakurikuler" : "Tambah Ekstrakurikuler"}</h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Nama Ekstrakurikuler</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs font-semibold">Kategori</label><input required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"><option value="draft">Draft</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select></div>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Deskripsi</label><textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs font-semibold">Pembina</label><input value={coachName} onChange={(e) => setCoachName(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Jadwal</label><input value={schedule} onChange={(e) => setSchedule(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Lokasi</label><input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. PRESTASI
 * ========================================================================== */
interface AchievementRow {
  id: string;
  title: string;
  category: string;
  level: string;
  year: number;
  awardResult: string;
  recipientDisplay: string | null;
  description: string;
  evidenceNote: string | null;
  status: string;
}

export function AchievementsManager() {
  const [items, load] = useCollection<AchievementRow>("/api/admin/achievements");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AchievementRow | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Akademik");
  const [level, setLevel] = useState("kabupaten");
  const [year, setYear] = useState(new Date().getFullYear());
  const [awardResult, setAwardResult] = useState("");
  const [recipientDisplay, setRecipientDisplay] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [status, setStatus] = useState("draft");

  function openForm(item?: AchievementRow) {
    setEditing(item ?? null);
    setTitle(item?.title ?? "");
    setCategory(item?.category ?? "Akademik");
    setLevel(item?.level ?? "kabupaten");
    setYear(item?.year ?? new Date().getFullYear());
    setAwardResult(item?.awardResult ?? "");
    setRecipientDisplay(item?.recipientDisplay ?? "");
    setDescription(item?.description ?? "");
    setEvidenceNote(item?.evidenceNote ?? "");
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/achievements/${editing.id}` : "/api/admin/achievements",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          level,
          year: Number(year),
          awardResult,
          recipientDisplay: recipientDisplay || null,
          description,
          evidenceNote,
          status,
        }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan prestasi.");
      return;
    }
    setSuccess("Prestasi disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/achievements/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Prestasi dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Prestasi"
        description="Setiap prestasi wajib menyertakan catatan bukti/konfirmasi resmi sekolah."
        actions={<Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" /><span>Tambah Prestasi</span></Button>}
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">Belum ada data prestasi.</div>
        ) : items.map((a) => (
          <div key={a.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2"><StatusBadge status={a.status} /><Badge tone="accent">{a.level}</Badge><span className="text-xs text-ink-muted">{a.year}</span></div>
              <p className="mt-1 font-bold text-ink">{a.title}</p>
              <p className="text-sm text-brand-700">{a.awardResult}</p>
              <p className="text-xs text-ink-muted">Bukti: {a.evidenceNote || "-"}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => openForm(a)}><Edit className="h-3.5 w-3.5" aria-hidden="true" /><span>Edit</span></Button>
              <Button size="sm" variant="danger" onClick={() => remove(a.id)}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">{editing ? "Edit Prestasi" : "Tambah Prestasi"}</h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Nama Lomba / Prestasi</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className="mb-1 block text-xs font-semibold">Kategori</label><input required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Tingkat</label><select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"><option value="sekolah">Sekolah</option><option value="kecamatan">Kecamatan</option><option value="kabupaten">Kabupaten</option><option value="provinsi">Provinsi</option><option value="nasional">Nasional</option><option value="internasional">Internasional</option></select></div>
                <div><label className="mb-1 block text-xs font-semibold">Tahun</label><input type="number" required value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs font-semibold">Hasil / Penghargaan</label><input required value={awardResult} onChange={(e) => setAwardResult(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Penerima (Disetujui Publik)</label><input value={recipientDisplay} onChange={(e) => setRecipientDisplay(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Deskripsi</label><textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-xs font-semibold">Catatan Bukti / Nomor Piagam (Wajib)</label><input required minLength={5} value={evidenceNote} onChange={(e) => setEvidenceNote(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-xs font-semibold">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"><option value="draft">Draft</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select></div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 5. GALERI KEGIATAN
 * ========================================================================== */
interface AlbumRow {
  id: string;
  title: string;
  category: string;
  year: number;
  description: string | null;
  coverMediaId: string | null;
  consentVerified: boolean;
  status: string;
  items: Array<{ mediaId: string }>;
}

export function GalleryManager({ permissions }: { permissions: string[] }) {
  const [items, load] = useCollection<AlbumRow>("/api/admin/gallery");
  const media = useMediaOptions();
  const canManage = permissions.includes("gallery.manage");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AlbumRow | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kegiatan");
  const [year, setYear] = useState(new Date().getFullYear());
  const [description, setDescription] = useState("");
  const [coverMediaId, setCoverMediaId] = useState("");
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [consentVerified, setConsentVerified] = useState(false);
  const [status, setStatus] = useState("draft");

  function openForm(item?: AlbumRow) {
    setEditing(item ?? null);
    setTitle(item?.title ?? "");
    setCategory(item?.category ?? "Kegiatan");
    setYear(item?.year ?? new Date().getFullYear());
    setDescription(item?.description ?? "");
    setCoverMediaId(item?.coverMediaId ?? "");
    setSelectedMediaIds(item?.items.map((i) => i.mediaId) ?? []);
    setConsentVerified(item?.consentVerified ?? false);
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/gallery/${editing.id}` : "/api/admin/gallery",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          year: Number(year),
          description: description || null,
          coverMediaId: coverMediaId || null,
          consentVerified,
          status,
          items: selectedMediaIds.map((mediaId) => ({ mediaId })),
        }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan album galeri.");
      return;
    }
    setSuccess("Album galeri disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Album dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Galeri Kegiatan"
        description="Album hanya dapat diterbitkan setelah verifikasi izin publikasi dicentang oleh petugas berwenang."
        actions={<Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" /><span>Album Baru</span></Button>}
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">Belum ada album galeri.</div>
        ) : items.map((a) => (
          <div key={a.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={a.status} />
                <Badge tone={a.consentVerified ? "success" : "warning"}>
                  {a.consentVerified ? "Izin Foto Terverifikasi" : "Menunggu Verifikasi Izin"}
                </Badge>
                <span className="text-xs text-ink-muted">{a.items.length} foto • {a.year}</span>
              </div>
              <p className="mt-1 font-bold text-ink">{a.title}</p>
            </div>
            {canManage && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openForm(a)}><Edit className="h-3.5 w-3.5" aria-hidden="true" /><span>Edit</span></Button>
                <Button size="sm" variant="danger" onClick={() => remove(a.id)}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
              </div>
            )}
          </div>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">{editing ? "Edit Album" : "Album Galeri Baru"}</h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Judul Album</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs font-semibold">Kategori</label><input required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Tahun</label><input type="number" required value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Deskripsi</label><textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Sampul Album</label>
                <select value={coverMediaId} onChange={(e) => setCoverMediaId(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                  <option value="">Pilih sampul</option>
                  {media.filter((m) => m.mediaType === "image").map((m) => <option key={m.id} value={m.id}>{m.originalName}</option>)}
                </select>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold">Pilih Foto untuk Album</p>
                <div className="max-h-36 space-y-1 overflow-y-auto rounded-lg border border-border p-2 text-xs">
                  {media.filter((m) => m.mediaType === "image").map((m) => (
                    <label key={m.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedMediaIds.includes(m.id)}
                        onChange={(e) =>
                          setSelectedMediaIds((prev) =>
                            e.target.checked ? [...prev, m.id] : prev.filter((x) => x !== m.id),
                          )
                        }
                      />
                      <span>{m.originalName} ({m.visibility})</span>
                    </label>
                  ))}
                </div>
              </div>
              {canManage && (
                <div className="grid gap-3 sm:grid-cols-2 pt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input type="checkbox" checked={consentVerified} onChange={(e) => setConsentVerified(e.target.checked)} className="h-4 w-4 accent-brand-700" />
                    <span>Izin publikasi terverifikasi</span>
                  </label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                    <option value="draft">Draft</option>
                    <option value="published">Terbit</option>
                    <option value="archived">Diarsipkan</option>
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 6. DOKUMEN UNDUHAN
 * ========================================================================== */
interface DocRow {
  id: string;
  title: string;
  category: string;
  description: string | null;
  mediaId: string;
  isPublic: boolean;
  downloadCount: number;
  status: string;
  media: { originalName: string; sizeBytes: number };
}

export function DocumentsManager({ permissions }: { permissions: string[] }) {
  const [items, load] = useCollection<DocRow>("/api/admin/documents");
  const media = useMediaOptions();
  const canManage = permissions.includes("documents.manage");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DocRow | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Akademik");
  const [description, setDescription] = useState("");
  const [mediaId, setMediaId] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [status, setStatus] = useState("draft");

  function openForm(item?: DocRow) {
    setEditing(item ?? null);
    setTitle(item?.title ?? "");
    setCategory(item?.category ?? "Akademik");
    setDescription(item?.description ?? "");
    setMediaId(item?.mediaId ?? media[0]?.id ?? "");
    setIsPublic(item?.isPublic ?? false);
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/documents/${editing.id}` : "/api/admin/documents",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, description: description || null, mediaId, isPublic, status }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan dokumen.");
      return;
    }
    setSuccess("Dokumen disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/documents/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Dokumen dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pusat Dokumen"
        description="Unggah berkas melalui Media Library lalu tautkan di sini. Dokumen internal (isPublic=false) tidak pernah tampil ke publik."
        actions={canManage ? <Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" /><span>Tambah Dokumen</span></Button> : undefined}
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">Belum ada dokumen terdaftar.</div>
        ) : items.map((d) => (
          <div key={d.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={d.status} />
                <Badge tone={d.isPublic ? "success" : "warning"}>{d.isPublic ? "Publik" : "Internal Only"}</Badge>
                <span className="text-xs text-ink-muted">{d.media.originalName} ({formatBytes(d.media.sizeBytes)}) • {d.downloadCount} unduhan</span>
              </div>
              <p className="mt-1 font-bold text-ink">{d.title}</p>
            </div>
            {canManage && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openForm(d)}><Edit className="h-3.5 w-3.5" aria-hidden="true" /><span>Edit</span></Button>
                <Button size="sm" variant="danger" onClick={() => remove(d.id)}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
              </div>
            )}
          </div>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">{editing ? "Edit Dokumen" : "Dokumen Baru"}</h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Judul Dokumen</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-xs font-semibold">Kategori</label><input required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Pilih Berkas dari Media Library</label>
                <select required value={mediaId} onChange={(e) => setMediaId(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                  <option value="">-- Pilih File --</option>
                  {media.map((m) => <option key={m.id} value={m.id}>{m.originalName} ({m.mediaType})</option>)}
                </select>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Deskripsi</label><textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="h-4 w-4 accent-brand-700" /><span>Tersedia untuk Publik</span></label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"><option value="draft">Draft</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select>
              </div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 7. FAQ
 * ========================================================================== */
interface FaqRow {
  id: string;
  question: string;
  answerHtml: string;
  category: string;
  sortOrder: number;
  status: string;
}

export function FaqManager() {
  const [items, load] = useCollection<FaqRow>("/api/admin/faqs");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FaqRow | null>(null);

  const [question, setQuestion] = useState("");
  const [answerHtml, setAnswerHtml] = useState("<p></p>");
  const [category, setCategory] = useState("Umum");
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState("draft");

  function openForm(item?: FaqRow) {
    setEditing(item ?? null);
    setQuestion(item?.question ?? "");
    setAnswerHtml(item?.answerHtml ?? "<p></p>");
    setCategory(item?.category ?? "Umum");
    setSortOrder(item?.sortOrder ?? 0);
    setStatus(item?.status ?? "draft");
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(
      editing ? `/api/admin/faqs/${editing.id}` : "/api/admin/faqs",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answerHtml, category, sortOrder: Number(sortOrder), status }),
      },
    );
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Gagal menyimpan FAQ.");
      return;
    }
    setSuccess("FAQ disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("FAQ dihapus.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen FAQ"
        description="Pertanyaan umum dan jawaban resmi sekolah."
        actions={<Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" /><span>Tambah FAQ</span></Button>}
      />
      <AdminAlert error={error} success={success} onClear={() => { setError(null); setSuccess(null); }} />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">Belum ada FAQ.</div>
        ) : items.map((f) => (
          <div key={f.id} className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2"><StatusBadge status={f.status} /><Badge tone="info">{f.category}</Badge></div>
              <p className="mt-1 font-bold text-ink">{f.question}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => openForm(f)}><Edit className="h-3.5 w-3.5" aria-hidden="true" /><span>Edit</span></Button>
              <Button size="sm" variant="danger" onClick={() => remove(f.id)}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">{editing ? "Edit FAQ" : "Tambah FAQ"}</h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-semibold">Pertanyaan</label><input required value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className="mb-1 block text-xs font-semibold">Kategori</label><input required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Urutan</label><input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-semibold">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"><option value="draft">Draft</option><option value="published">Terbit</option><option value="archived">Diarsipkan</option></select></div>
              </div>
              <div><label className="mb-1 block text-xs font-semibold">Jawaban (HTML)</label><textarea required rows={4} value={answerHtml} onChange={(e) => setAnswerHtml(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs" /></div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
