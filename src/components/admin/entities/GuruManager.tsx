"use client";

import React, { useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import { useCollection, useMediaOptions } from "@/components/admin/entities/hooks";
import { apiRequest } from "@/lib/http/client";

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
    const res = await apiRequest(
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
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan data guru.");
      return;
    }
    setSuccess("Data guru/staf disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await apiRequest(`/api/admin/teachers/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Data guru/staf dihapus.");
      load();
    } else {
      setError(res.error);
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
            Belum ada data guru/staf yang ditambahkan.
          </div>
        ) : (
          items.map((t) => (
            <div
              key={t.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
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
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">
              {editing ? "Edit Guru/Staf" : "Tambah Guru/Staf"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Lengkap & Gelar</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as never)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="pimpinan">Pimpinan</option>
                    <option value="guru">Guru</option>
                    <option value="tenaga_kependidikan">Tenaga Kependidikan</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Jabatan</label>
                  <input
                    required
                    value={positionTitle}
                    onChange={(e) => setPositionTitle(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Mata Pelajaran (opsional)
                  </label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Foto (Media Publik)</label>
                  <select
                    value={photoMediaId}
                    onChange={(e) => setPhotoMediaId(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="">Tanpa foto</option>
                    {media
                      .filter((m) => m.mediaType === "image")
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.originalName}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Profil Singkat (opsional)
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={publicationApproved}
                    onChange={(e) => setPublicationApproved(e.target.checked)}
                    className="h-4 w-4 accent-brand-700"
                  />
                  <span>Persetujuan publikasi dikonfirmasi</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as never)}
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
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
