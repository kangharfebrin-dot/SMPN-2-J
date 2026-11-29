"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit, History, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import {
  getAvailableTransitions,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { formatDateId } from "@/lib/utils/date";

interface PageRow {
  id: string;
  slug: string;
  title: string;
  sectionGroup: string;
  summary: string | null;
  bodyHtml: string;
  status: ContentStatusValue;
  updatedAt: string;
}

interface RevisionRow {
  id: string;
  version: number;
  changeSummary: string | null;
  createdAt: string;
  createdBy: { name: string } | null;
}

export function PagesManager({ permissions }: { permissions: string[] }) {
  const [items, setItems] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editing, setEditing] = useState<PageRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [sectionGroup, setSectionGroup] = useState("profil");
  const [summary, setSummary] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");

  const [revisionPageId, setRevisionPageId] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/pages");
      const json = await res.json();
      if (res.ok && json.ok) {
        setItems(json.data.items);
      } else {
        setError(json.error || "Gagal memuat halaman.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/pages")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json.ok) setItems(json.data.items);
        else setError(json.error || "Gagal memuat halaman.");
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
    setSlug("");
    setSectionGroup("umum");
    setSummary("");
    setBodyHtml("<p></p>");
    setModalOpen(true);
  }

  function openEdit(p: PageRow) {
    setEditing(p);
    setTitle(p.title);
    setSlug(p.slug);
    setSectionGroup(p.sectionGroup);
    setSummary(p.summary ?? "");
    setBodyHtml(p.bodyHtml);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(
        editing ? `/api/admin/pages/${editing.id}` : "/api/admin/pages",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            slug,
            sectionGroup,
            summary: summary || null,
            bodyHtml,
          }),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal menyimpan halaman.");
        return;
      }
      setSuccess("Halaman berhasil disimpan.");
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(id: string, to: ContentStatusValue) {
    setError(null);
    setSuccess(null);
    const res = await fetch(`/api/admin/pages/${id}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Gagal mengubah status halaman.");
      return;
    }
    setSuccess(`Status halaman diperbarui ke "${to}".`);
    await loadData();
  }

  async function openRevisions(id: string) {
    setRevisionPageId(id);
    const res = await fetch(`/api/admin/pages/${id}`);
    const json = await res.json();
    if (res.ok && json.ok) setRevisions(json.data.revisions);
  }

  async function handleRestore(pageId: string, revisionId: string) {
    const res = await fetch(`/api/admin/pages/${pageId}/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revisionId }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSuccess("Revisi halaman dipulihkan.");
      setRevisionPageId(null);
      await loadData();
    } else {
      setError(json.error || "Gagal memulihkan revisi.");
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Halaman"
        description="Kelola halaman profil sekolah, akademik, kebijakan, dan alur persetujuannya."
        actions={
          permissions.includes("pages.create") ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Halaman Baru</span>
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
          Memuat daftar halaman...
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const transitions = getAvailableTransitions("pages", item.status, permissions);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs font-semibold uppercase text-brand-700">
                        {item.sectionGroup}
                      </span>
                      <code className="text-xs text-ink-muted">{item.slug}</code>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-ink">{item.title}</h2>
                    {item.summary && (
                      <p className="mt-1 text-sm text-ink-muted">{item.summary}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {permissions.includes("pages.edit") && (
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
          aria-label="Editor Halaman"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-xl font-bold text-ink">
              {editing ? `Edit: ${editing.title}` : "Buat Halaman Baru"}
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label htmlFor="pg-title" className="mb-1 block text-sm font-semibold">
                  Judul Halaman
                </label>
                <input
                  id="pg-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              {!editing && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pg-slug" className="mb-1 block text-sm font-semibold">
                      Slug
                    </label>
                    <input
                      id="pg-slug"
                      required
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pg-group" className="mb-1 block text-sm font-semibold">
                      Kelompok
                    </label>
                    <select
                      id="pg-group"
                      value={sectionGroup}
                      onChange={(e) => setSectionGroup(e.target.value)}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    >
                      <option value="profil">profil</option>
                      <option value="akademik">akademik</option>
                      <option value="ppdb">ppdb</option>
                      <option value="kebijakan">kebijakan</option>
                      <option value="umum">umum</option>
                    </select>
                  </div>
                </div>
              )}
              <div>
                <label htmlFor="pg-sum" className="mb-1 block text-sm font-semibold">
                  Ringkasan
                </label>
                <input
                  id="pg-sum"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pg-body" className="mb-1 block text-sm font-semibold">
                  Konten HTML Terstruktur
                </label>
                <textarea
                  id="pg-body"
                  required
                  rows={10}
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

      {revisionPageId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat Revisi Halaman"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-ink">
              Riwayat Revisi Halaman
            </h2>
            <ul className="mt-4 space-y-2">
              {revisions.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">
                      v{r.version} — {r.changeSummary || "Pembaruan"}
                    </p>
                    <p className="text-ink-muted">
                      {r.createdBy?.name || "Sistem"} •{" "}
                      {formatDateId(r.createdAt, { withTime: true, shortMonth: true })}
                    </p>
                  </div>
                  {permissions.includes("pages.edit") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRestore(revisionPageId, r.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pulihkan</span>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={() => setRevisionPageId(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
