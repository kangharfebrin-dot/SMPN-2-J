"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Eye, FileText, Lock, ShieldCheck, Trash2, Upload, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import { formatBytes } from "@/lib/utils/slug";

interface MediaRow {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  mediaType: "image" | "video" | "document";
  category: string;
  altText: string;
  caption: string | null;
  visibility: "public" | "private";
  consentVerified: boolean;
  createdAt: string;
}

export function MediaManager({ permissions }: { permissions: string[] }) {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [mediaTypeFilter, setMediaTypeFilter] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Upload state
  const [files, setFiles] = useState<FileList | null>(null);
  const [category, setCategory] = useState("umum");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [consentVerified, setConsentVerified] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [previewItem, setPreviewItem] = useState<MediaRow | null>(null);

  const canManage = permissions.includes("media.manage");
  const canUpload = permissions.includes("media.upload");

  const loadData = useCallback(async () => {
    try {
      const sp = new URLSearchParams();
      if (search.trim()) sp.set("search", search.trim());
      if (mediaTypeFilter) sp.set("mediaType", mediaTypeFilter);
      const res = await fetch(`/api/admin/media?${sp.toString()}`);
      const json = await res.json();
      if (res.ok && json.ok) setItems(json.data.items);
      else setError(json.error || "Gagal memuat media library.");
    } finally {
      setLoading(false);
    }
  }, [search, mediaTypeFilter]);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams();
    if (search.trim()) sp.set("search", search.trim());
    if (mediaTypeFilter) sp.set("mediaType", mediaTypeFilter);
    fetch(`/api/admin/media?${sp.toString()}`)
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json.ok) setItems(json.data.items);
        else setError(json.error || "Gagal memuat media library.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, mediaTypeFilter]);

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!files || files.length === 0) {
      setError("Pilih minimal satu file untuk diunggah.");
      return;
    }

    setUploading(true);
    setProgress(0);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      if (f) formData.append("files", f);
    }
    formData.append("category", category);
    formData.append("altText", altText);
    formData.append("caption", caption);
    formData.append("visibility", canManage ? visibility : "private");
    formData.append("consentVerified", canManage && consentVerified ? "true" : "false");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        setProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };
    xhr.onload = () => {
      setUploading(false);
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.ok) {
          setSuccess(`${json.data.items.length} file berhasil diunggah dengan aman.`);
          setFiles(null);
          setAltText("");
          setCaption("");
          setProgress(100);
          loadData();
        } else {
          setError(json.error || "Unggahan ditolak oleh server.");
        }
      } catch {
        setError("Gagal membaca respons server.");
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      setError("Koneksi terputus saat mengunggah file.");
    };
    xhr.send(formData);
  }

  async function toggleVisibility(item: MediaRow) {
    const nextVis = item.visibility === "public" ? "private" : "public";
    const res = await fetch(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility: nextVis }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSuccess(`Visibilitas "${item.originalName}" diubah ke ${nextVis}.`);
      loadData();
    } else {
      setError(json.error || "Gagal mengubah visibilitas.");
    }
  }

  async function toggleConsent(item: MediaRow) {
    const res = await fetch(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consentVerified: !item.consentVerified }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSuccess(`Status izin publikasi "${item.originalName}" diperbarui.`);
      loadData();
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSuccess("File dihapus dan akses publik ditutup.");
      loadData();
    } else {
      setError(json.error || "Gagal menghapus file.");
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Media Library"
        description="Unggah gambar (PNG/JPEG/WebP/GIF) dan dokumen (PDF/DOCX/XLSX/PPTX) terisolasi dengan validasi magic bytes dan kontrol izin publikasi."
      />

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError(null);
          setSuccess(null);
        }}
      />

      {canUpload && (
        <form
          onSubmit={handleUpload}
          className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-2xs"
        >
          <h2 className="font-heading text-base font-bold text-ink">
            Unggah File Baru (Maks. 10 File)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="med-files" className="mb-1 block text-xs font-semibold">
                Pilih File (Gambar maks. 5MB, Dokumen maks. 10MB)
              </label>
              <input
                id="med-files"
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.xlsx,.pptx"
                onChange={(e) => setFiles(e.target.files)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="med-cat" className="mb-1 block text-xs font-semibold">
                Kategori
              </label>
              <input
                id="med-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="med-alt" className="mb-1 block text-xs font-semibold">
                Teks Alternatif (Alt Text)
              </label>
              <input
                id="med-alt"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Jelaskan isi gambar tanpa menebak identitas"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="med-cap" className="mb-1 block text-xs font-semibold">
                Caption (opsional)
              </label>
              <input
                id="med-cap"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>

            {canManage && (
              <div className="flex flex-wrap items-end gap-4">
                <div>
                  <label htmlFor="med-vis" className="mb-1 block text-xs font-semibold">
                    Visibilitas
                  </label>
                  <select
                    id="med-vis"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as never)}
                    className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="private">Privat (Internal)</option>
                    <option value="public">Publik</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 pb-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={consentVerified}
                    onChange={(e) => setConsentVerified(e.target.checked)}
                    className="h-4 w-4 accent-brand-700"
                  />
                  <span>Izin publikasi foto sudah diverifikasi</span>
                </label>
              </div>
            )}
          </div>

          {uploading && (
            <div className="space-y-1">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-100">
                <div
                  className="h-full bg-brand-700 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-ink-muted">Mengunggah... {progress}%</p>
            </div>
          )}

          <Button type="submit" loading={uploading}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Unggah ke Penyimpanan Aman</span>
          </Button>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama file, alt text, atau caption..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={mediaTypeFilter}
          onChange={(e) => setMediaTypeFilter(e.target.value)}
          aria-label="Filter tipe media"
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">Semua Tipe</option>
          <option value="image">Gambar</option>
          <option value="document">Dokumen</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Memuat media...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Belum ada berkas media.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
            >
              <div className="relative aspect-video bg-brand-50 flex items-center justify-center">
                {item.mediaType === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/media/${item.id}`}
                    alt={item.altText}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FileText className="h-10 w-10 text-brand-700" aria-hidden="true" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={item.visibility === "public" ? "success" : "neutral"}>
                    {item.visibility === "public" ? "Publik" : "Privat"}
                  </Badge>
                  <Badge tone={item.consentVerified ? "info" : "warning"}>
                    {item.consentVerified ? "Izin Terverifikasi" : "Izin Belum Verifikasi"}
                  </Badge>
                </div>
                <p className="mt-2 truncate font-bold text-ink" title={item.originalName}>
                  {item.originalName}
                </p>
                <p className="mt-0.5 text-ink-muted">
                  {formatBytes(item.sizeBytes)} • {item.category}
                </p>
                <p className="mt-1 line-clamp-2 text-ink-muted">Alt: {item.altText}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPreviewItem(item)}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pratinjau</span>
                  </Button>
                  {canManage && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleVisibility(item)}
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.visibility === "public" ? "Privatkan" : "Publikkan"}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleConsent(item)}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.consentVerified ? "Cabut Izin" : "Verifikasi Izin"}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Media"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">
              {previewItem.originalName}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              ID: <code>{previewItem.id}</code> • URL Internal:{" "}
              <code>/api/media/{previewItem.id}</code>
            </p>
            {previewItem.mediaType === "image" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/media/${previewItem.id}`}
                alt={previewItem.altText}
                className="mt-4 max-h-96 w-full rounded-lg object-contain bg-surface"
              />
            )}
            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={() => setPreviewItem(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
