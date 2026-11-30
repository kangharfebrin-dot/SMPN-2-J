"use client";

import React, { useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import { useCollection } from "@/components/admin/entities/hooks";
import { apiRequest } from "@/lib/http/client";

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
    const res = await apiRequest(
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
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan prestasi.");
      return;
    }
    setSuccess("Prestasi disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await apiRequest(`/api/admin/achievements/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Prestasi dihapus.");
      load();
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Prestasi"
        description="Setiap prestasi wajib menyertakan catatan bukti/konfirmasi resmi sekolah."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Prestasi</span>
          </Button>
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
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
            Belum ada data prestasi.
          </div>
        ) : (
          items.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={a.status} />
                  <Badge tone="accent">{a.level}</Badge>
                  <span className="text-xs text-ink-muted">{a.year}</span>
                </div>
                <p className="mt-1 font-bold text-ink">{a.title}</p>
                <p className="text-sm text-brand-700">{a.awardResult}</p>
                <p className="text-xs text-ink-muted">Bukti: {a.evidenceNote || "-"}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openForm(a)}>
                  <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(a.id)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">
              {editing ? "Edit Prestasi" : "Tambah Prestasi"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Lomba / Prestasi</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kategori</label>
                  <input
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tingkat</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="sekolah">Sekolah</option>
                    <option value="kecamatan">Kecamatan</option>
                    <option value="kabupaten">Kabupaten</option>
                    <option value="provinsi">Provinsi</option>
                    <option value="nasional">Nasional</option>
                    <option value="internasional">Internasional</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tahun</label>
                  <input
                    type="number"
                    required
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Hasil / Penghargaan
                  </label>
                  <input
                    required
                    value={awardResult}
                    onChange={(e) => setAwardResult(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Penerima (Disetujui Publik)
                  </label>
                  <input
                    value={recipientDisplay}
                    onChange={(e) => setRecipientDisplay(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Deskripsi</label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Catatan Bukti / Nomor Piagam (Wajib)
                </label>
                <input
                  required
                  minLength={5}
                  value={evidenceNote}
                  onChange={(e) => setEvidenceNote(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Terbit</option>
                  <option value="archived">Diarsipkan</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">Simpan</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
