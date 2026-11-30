"use client";

import React, { useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import { useCollection, useMediaOptions } from "@/components/admin/entities/hooks";
import { apiRequest } from "@/lib/http/client";
import { formatBytes } from "@/lib/utils/slug";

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
    const res = await apiRequest(
      editing ? `/api/admin/documents/${editing.id}` : "/api/admin/documents",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description: description || null,
          mediaId,
          isPublic,
          status,
        }),
      },
    );
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan dokumen.");
      return;
    }
    setSuccess("Dokumen disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await apiRequest(`/api/admin/documents/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Dokumen dihapus.");
      load();
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pusat Dokumen"
        description="Unggah berkas melalui Media Library lalu tautkan di sini. Dokumen internal (isPublic=false) tidak pernah tampil ke publik."
        actions={
          canManage ? (
            <Button onClick={() => openForm()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Dokumen</span>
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
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
            Belum ada dokumen terdaftar.
          </div>
        ) : (
          items.map((d) => (
            <div
              key={d.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={d.status} />
                  <Badge tone={d.isPublic ? "success" : "warning"}>
                    {d.isPublic ? "Publik" : "Internal Only"}
                  </Badge>
                  <span className="text-xs text-ink-muted">
                    {d.media.originalName} ({formatBytes(d.media.sizeBytes)}) •{" "}
                    {d.downloadCount} unduhan
                  </span>
                </div>
                <p className="mt-1 font-bold text-ink">{d.title}</p>
              </div>
              {canManage && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openForm(d)}>
                    <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(d.id)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}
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
              {editing ? "Edit Dokumen" : "Dokumen Baru"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Judul Dokumen</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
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
                <label className="mb-1 block text-xs font-semibold">
                  Pilih Berkas dari Media Library
                </label>
                <select
                  required
                  value={mediaId}
                  onChange={(e) => setMediaId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                >
                  <option value="">-- Pilih File --</option>
                  {media.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.originalName} ({m.mediaType})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Deskripsi</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="h-4 w-4 accent-brand-700"
                  />
                  <span>Tersedia untuk Publik</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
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
