"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit, History, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import {
  getAvailableTransitions,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { formatDateId } from "@/lib/utils/date";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  categoryId: string;
  coverMediaId: string | null;
  authorDisplayName: string | null;
  isFeatured: boolean;
  status: ContentStatusValue;
  reviewNotes: string | null;
  scheduledFor: string | null;
  publishedAt: string | null;
  updatedAt: string;
  category: Category;
  author: { id: string; name: string } | null;
}

interface RevisionItem {
  id: string;
  version: number;
  changeSummary: string | null;
  createdAt: string;
  createdBy: { name: string } | null;
}

interface MediaOption {
  id: string;
  originalName: string;
  altText: string;
}

export function BeritaManager({
  userId,
  permissions,
}: {
  userId: string;
  permissions: string[];
}) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [mediaOptions, setMediaOptions] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal state
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [coverMediaId, setCoverMediaId] = useState("");
  const [authorDisplayName, setAuthorDisplayName] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  // Workflow & Revision drawer
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [revisionNewsId, setRevisionNewsId] = useState<string | null>(null);
  const [reviewNotesInput, setReviewNotesInput] = useState("");
  const [scheduleInput, setScheduleInput] = useState("");

  const loadData = useCallback(async () => {
    try {
      const sp = new URLSearchParams();
      sp.set("page", String(page));
      if (search.trim()) sp.set("search", search.trim());
      if (statusFilter) sp.set("status", statusFilter);

      const [newsRes, mediaRes] = await Promise.all([
        fetch(`/api/admin/news?${sp.toString()}`),
        fetch("/api/admin/media?mediaType=image&limit=50"),
      ]);
      const newsJson = await newsRes.json();
      if (!newsRes.ok || !newsJson.ok) {
        setError(newsJson.error || "Gagal memuat berita.");
        return;
      }
      setItems(newsJson.data.items);
      setCategories(newsJson.data.categories);
      setTotalPages(newsJson.data.totalPages);

      if (mediaRes.ok) {
        const mediaJson = await mediaRes.json();
        if (mediaJson.ok) setMediaOptions(mediaJson.data.items);
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams();
    sp.set("page", String(page));
    if (search.trim()) sp.set("search", search.trim());
    if (statusFilter) sp.set("status", statusFilter);

    Promise.all([
      fetch(`/api/admin/news?${sp.toString()}`).then((r) =>
        r.json().then((j) => ({ ok: r.ok, j })),
      ),
      fetch("/api/admin/media?mediaType=image&limit=50").then((r) =>
        r.ok ? r.json() : null,
      ),
    ])
      .then(([newsOut, mediaJson]) => {
        if (!active) return;
        if (!newsOut.ok || !newsOut.j.ok) {
          setError(newsOut.j.error || "Gagal memuat berita.");
          return;
        }
        setItems(newsOut.j.data.items);
        setCategories(newsOut.j.data.categories);
        setTotalPages(newsOut.j.data.totalPages);
        if (mediaJson?.ok) setMediaOptions(mediaJson.data.items);
      })
      .catch(() => {
        if (active) setError("Gagal terhubung ke server.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setBodyHtml("<p></p>");
    setCategoryId(categories[0]?.id ?? "");
    setCoverMediaId("");
    setAuthorDisplayName("");
    setIsFeatured(false);
    setModalOpen(true);
  }

  function openEdit(item: NewsItem) {
    setEditing(item);
    setTitle(item.title);
    setSlug(item.slug);
    setExcerpt(item.excerpt);
    setBodyHtml(item.bodyHtml);
    setCategoryId(item.categoryId);
    setCoverMediaId(item.coverMediaId ?? "");
    setAuthorDisplayName(item.authorDisplayName ?? "");
    setIsFeatured(item.isFeatured);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        title,
        ...(slug.trim() ? { slug: slug.trim() } : {}),
        excerpt,
        bodyHtml,
        categoryId: categoryId || categories[0]?.id || "",
        coverMediaId: coverMediaId || null,
        authorDisplayName: authorDisplayName.trim() || null,
        isFeatured,
      };

      const res = await fetch(
        editing ? `/api/admin/news/${editing.id}` : "/api/admin/news",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal menyimpan berita.");
        return;
      }

      setSuccess(editing ? "Berita berhasil diperbarui." : "Draft berita berhasil dibuat.");
      setModalOpen(false);
      await loadData();
    } catch {
      setError("Terjadi kesalahan saat menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(id: string, toStatus: ContentStatusValue) {
    setError(null);
    setSuccess(null);

    const payload: Record<string, unknown> = {
      status: toStatus,
      ...(reviewNotesInput.trim() ? { reviewNotes: reviewNotesInput.trim() } : {}),
      ...(toStatus === "scheduled" && scheduleInput
        ? { scheduledFor: new Date(scheduleInput).toISOString() }
        : {}),
    };

    const res = await fetch(`/api/admin/news/${id}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Gagal mengubah status.");
      return;
    }

    setReviewNotesInput("");
    setScheduleInput("");
    setSuccess(`Status berita diperbarui menjadi "${toStatus}".`);
    await loadData();
  }

  async function openRevisions(newsId: string) {
    setRevisionNewsId(newsId);
    const res = await fetch(`/api/admin/news/${newsId}`);
    const json = await res.json();
    if (res.ok && json.ok) {
      setRevisions(json.data.revisions);
    }
  }

  async function handleRestoreRevision(newsId: string, revisionId: string) {
    const res = await fetch(`/api/admin/news/${newsId}/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revisionId }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Gagal memulihkan revisi.");
      return;
    }
    setSuccess("Konten berhasil dipulihkan dari riwayat revisi.");
    setRevisionNewsId(null);
    await loadData();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Gagal menghapus berita.");
      return;
    }
    setSuccess("Berita dihapus.");
    await loadData();
  }

  const canCreate = permissions.includes("news.create");
  const canDelete = permissions.includes("news.delete");

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Berita"
        description="Kelola draft, review editorial, persetujuan, penjadwalan, dan riwayat revisi berita sekolah."
        actions={
          canCreate ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tulis Berita Baru</span>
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
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Cari judul atau ringkasan..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          aria-label="Filter status"
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">Semua Status</option>
          <option value="draft">Draft</option>
          <option value="submitted">Menunggu Pemeriksaan</option>
          <option value="in_review">Sedang Ditinjau</option>
          <option value="revision_required">Perlu Revisi</option>
          <option value="approved">Disetujui</option>
          <option value="scheduled">Terjadwal</option>
          <option value="published">Terbit</option>
          <option value="archived">Diarsipkan</option>
        </select>
      </div>

      {/* Workflow Notes / Schedule Controls */}
      <div className="grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="wf-notes" className="mb-1 block text-xs font-semibold text-ink-muted">
            Catatan Review / Revisi (opsional sebelum menekan tombol transisi)
          </label>
          <input
            id="wf-notes"
            type="text"
            value={reviewNotesInput}
            onChange={(e) => setReviewNotesInput(e.target.value)}
            placeholder="Contoh: Perbaiki ejaan tanggal kegiatan"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="wf-sched" className="mb-1 block text-xs font-semibold text-ink-muted">
            Waktu Jadwal Publikasi (wajib jika memilih Jadwalkan Publikasi)
          </label>
          <input
            id="wf-sched"
            type="datetime-local"
            value={scheduleInput}
            onChange={(e) => setScheduleInput(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* News List */}
      {loading ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Memuat daftar berita...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Belum ada berita yang sesuai filter.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const canEdit =
              permissions.includes("news.edit_any") ||
              (permissions.includes("news.edit_own") &&
                item.author?.id === userId &&
                (item.status === "draft" || item.status === "revision_required"));

            const transitions = getAvailableTransitions("news", item.status, permissions);

            return (
              <article
                key={item.id}
                className="rounded-xl border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs font-semibold text-brand-700">
                        {item.category.name}
                      </span>
                      <span className="text-xs text-ink-muted">
                        Slug: <code>/berita/{item.slug}</code>
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-ink">{item.title}</h2>
                    <p className="text-sm text-ink-muted">{item.excerpt}</p>
                    {item.reviewNotes && (
                      <p className="rounded bg-amber-50 px-2.5 py-1 text-xs text-amber-950">
                        Catatan editorial: {item.reviewNotes}
                      </p>
                    )}
                    <p className="text-xs text-ink-muted">
                      Penulis: {item.author?.name || "-"} • Diperbarui:{" "}
                      {formatDateId(item.updatedAt, { withTime: true, shortMonth: true })}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {canEdit && (
                      <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                        <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openRevisions(item.id)}
                    >
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Revisi</span>
                    </Button>
                    {canDelete && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </Button>
                    )}
                  </div>
                </div>

                {transitions.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                    {transitions.map((t) => (
                      <Button
                        key={t.to}
                        size="sm"
                        variant={t.to === "published" ? "primary" : "secondary"}
                        onClick={() => handleTransition(item.id, t.to)}
                      >
                        {t.label}
                      </Button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </Button>
          <span className="text-xs text-ink-muted">
            Halaman {page} dari {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit Berita" : "Tulis Berita Baru"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-xl font-bold text-ink">
              {editing ? "Edit Berita" : "Buat Draft Berita Baru"}
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label htmlFor="news-title" className="mb-1 block text-sm font-semibold">
                  Judul Berita
                </label>
                <input
                  id="news-title"
                  required
                  minLength={5}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="news-cat" className="mb-1 block text-sm font-semibold">
                    Kategori
                  </label>
                  <select
                    id="news-cat"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="news-slug" className="mb-1 block text-sm font-semibold">
                    Slug URL (opsional)
                  </label>
                  <input
                    id="news-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="otomatis-dari-judul"
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="news-excerpt" className="mb-1 block text-sm font-semibold">
                  Ringkasan Berita
                </label>
                <textarea
                  id="news-excerpt"
                  required
                  minLength={10}
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="news-body" className="mb-1 block text-sm font-semibold">
                  Isi Artikel (HTML terstruktur; disanitasi di server)
                </label>
                <textarea
                  id="news-body"
                  required
                  minLength={20}
                  rows={8}
                  value={bodyHtml}
                  onChange={(e) => setBodyHtml(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="news-cover" className="mb-1 block text-sm font-semibold">
                    Gambar Utama (dari Media Library)
                  </label>
                  <select
                    id="news-cover"
                    value={coverMediaId}
                    onChange={(e) => setCoverMediaId(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="">Tanpa gambar utama</option>
                    {mediaOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.originalName} ({m.altText})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="news-author" className="mb-1 block text-sm font-semibold">
                    Nama Penulis yang Ditampilkan
                  </label>
                  <input
                    id="news-author"
                    value={authorDisplayName}
                    onChange={(e) => setAuthorDisplayName(e.target.value)}
                    placeholder="Redaksi Sekolah / Nama Guru"
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-brand-700"
                />
                <span>Tandai sebagai Berita Utama (Featured)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" loading={saving}>
                  Simpan Draft
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revisions Modal */}
      {revisionNewsId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat Revisi Berita"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">
              Riwayat Revisi Konten
            </h2>
            <ul className="mt-4 space-y-2.5">
              {revisions.map((rev) => (
                <li
                  key={rev.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      Versi {rev.version} — {rev.changeSummary || "Pembaruan"}
                    </p>
                    <p className="text-ink-muted">
                      {rev.createdBy?.name || "Sistem"} •{" "}
                      {formatDateId(rev.createdAt, { withTime: true, shortMonth: true })}
                    </p>
                  </div>
                  {permissions.includes("news.edit_any") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRestoreRevision(revisionNewsId, rev.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pulihkan</span>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={() => setRevisionNewsId(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
