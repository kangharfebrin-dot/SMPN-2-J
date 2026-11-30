"use client";

import React, { useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import { useCollection, useMediaOptions } from "@/components/admin/entities/hooks";
import { apiRequest } from "@/lib/http/client";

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
    const res = await apiRequest(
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
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan album galeri.");
      return;
    }
    setSuccess("Album galeri disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await apiRequest(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Album dihapus.");
      load();
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Galeri Kegiatan"
        description="Album hanya dapat diterbitkan setelah verifikasi izin publikasi dicentang oleh petugas berwenang."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Album Baru</span>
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
            Belum ada album galeri.
          </div>
        ) : (
          items.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={a.status} />
                  <Badge tone={a.consentVerified ? "success" : "warning"}>
                    {a.consentVerified
                      ? "Izin Foto Terverifikasi"
                      : "Menunggu Verifikasi Izin"}
                  </Badge>
                  <span className="text-xs text-ink-muted">
                    {a.items.length} foto • {a.year}
                  </span>
                </div>
                <p className="mt-1 font-bold text-ink">{a.title}</p>
              </div>
              {canManage && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openForm(a)}>
                    <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(a.id)}>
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
              {editing ? "Edit Album" : "Album Galeri Baru"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Judul Album</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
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
              <div>
                <label className="mb-1 block text-xs font-semibold">Deskripsi</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Sampul Album</label>
                <select
                  value={coverMediaId}
                  onChange={(e) => setCoverMediaId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                >
                  <option value="">Pilih sampul</option>
                  {media
                    .filter((m) => m.mediaType === "image")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.originalName}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold">Pilih Foto untuk Album</p>
                <div className="max-h-36 space-y-1 overflow-y-auto rounded-lg border border-border p-2 text-xs">
                  {media
                    .filter((m) => m.mediaType === "image")
                    .map((m) => (
                      <label key={m.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedMediaIds.includes(m.id)}
                          onChange={(e) =>
                            setSelectedMediaIds((prev) =>
                              e.target.checked
                                ? [...prev, m.id]
                                : prev.filter((x) => x !== m.id),
                            )
                          }
                        />
                        <span>
                          {m.originalName} ({m.visibility})
                        </span>
                      </label>
                    ))}
                </div>
              </div>
              {canManage && (
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={consentVerified}
                      onChange={(e) => setConsentVerified(e.target.checked)}
                      className="h-4 w-4 accent-brand-700"
                    />
                    <span>Izin publikasi terverifikasi</span>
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
              )}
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
