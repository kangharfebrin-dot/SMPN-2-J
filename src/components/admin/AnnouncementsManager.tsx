"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import {
  getAvailableTransitions,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { formatDateId } from "@/lib/utils/date";

interface AnnouncementRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  priority: "normal" | "important" | "urgent";
  summary: string;
  bodyHtml: string;
  startsAt: string | null;
  expiresAt: string | null;
  status: ContentStatusValue;
}

export function AnnouncementsManager({
  userId,
  permissions,
}: {
  userId: string;
  permissions: string[];
}) {
  void userId;
  const [items, setItems] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("umum");
  const [priority, setPriority] = useState<"normal" | "important" | "urgent">("normal");
  const [summary, setSummary] = useState("");
  const [bodyHtml, setBodyHtml] = useState("<p></p>");
  const [expiresAt, setExpiresAt] = useState("");

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/announcements");
      const json = await res.json();
      if (res.ok && json.ok) setItems(json.data.items);
      else setError(json.error || "Gagal memuat pengumuman.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/announcements")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json.ok) setItems(json.data.items);
        else setError(json.error || "Gagal memuat pengumuman.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setCategory("umum");
    setPriority("normal");
    setSummary("");
    setBodyHtml("<p></p>");
    setExpiresAt("");
    setModalOpen(true);
  }

  function openEdit(item: AnnouncementRow) {
    setEditing(item);
    setTitle(item.title);
    setCategory(item.category);
    setPriority(item.priority);
    setSummary(item.summary);
    setBodyHtml(item.bodyHtml);
    setExpiresAt(item.expiresAt ? item.expiresAt.slice(0, 16) : "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(
        editing ? `/api/admin/announcements/${editing.id}` : "/api/admin/announcements",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            category,
            priority,
            summary,
            bodyHtml,
            expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
          }),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal menyimpan pengumuman.");
        return;
      }
      setSuccess("Pengumuman berhasil disimpan.");
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(id: string, to: ContentStatusValue) {
    const res = await fetch(`/api/admin/announcements/${id}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Gagal mengubah status.");
      return;
    }
    setSuccess(`Status pengumuman diperbarui menjadi "${to}".`);
    await loadData();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSuccess("Pengumuman dihapus.");
      await loadData();
    } else {
      setError(json.error || "Gagal menghapus.");
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Pengumuman"
        description="Kelola pengumuman resmi beserta prioritas dan batas masa berlakunya."
        actions={
          permissions.includes("announcements.create") ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Buat Pengumuman</span>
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

      {loading ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Memuat pengumuman...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Belum ada pengumuman.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const transitions = getAvailableTransitions(
              "announcements",
              item.status,
              permissions,
            );
            return (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                        {item.priority}
                      </span>
                      <span className="text-xs text-ink-muted">{item.category}</span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-ink">{item.title}</h2>
                    <p className="mt-1 text-sm text-ink-muted">{item.summary}</p>
                    {item.expiresAt && (
                      <p className="mt-1 text-xs text-ink-muted">
                        Berlaku sampai: {formatDateId(item.expiresAt, { withTime: true })}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {permissions.includes("announcements.manage") && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                          <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {transitions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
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
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editor Pengumuman"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-xl font-bold text-ink">
              {editing ? "Edit Pengumuman" : "Buat Pengumuman Baru"}
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label htmlFor="ann-title" className="mb-1 block text-sm font-semibold">
                  Judul Pengumuman
                </label>
                <input
                  id="ann-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="ann-cat" className="mb-1 block text-sm font-semibold">
                    Kategori
                  </label>
                  <input
                    id="ann-cat"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ann-pri" className="mb-1 block text-sm font-semibold">
                    Prioritas
                  </label>
                  <select
                    id="ann-pri"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as never)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="normal">Normal</option>
                    <option value="important">Penting</option>
                    <option value="urgent">Mendesak</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ann-exp" className="mb-1 block text-sm font-semibold">
                    Kedaluwarsa (opsional)
                  </label>
                  <input
                    id="ann-exp"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="ann-sum" className="mb-1 block text-sm font-semibold">
                  Ringkasan
                </label>
                <textarea
                  id="ann-sum"
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ann-body" className="mb-1 block text-sm font-semibold">
                  Isi Pengumuman (HTML)
                </label>
                <textarea
                  id="ann-body"
                  required
                  rows={6}
                  value={bodyHtml}
                  onChange={(e) => setBodyHtml(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" loading={saving}>
                  Simpan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
