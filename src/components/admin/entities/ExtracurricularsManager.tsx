"use client";

import React, { useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader, StatusBadge } from "@/components/admin/AdminUi";
import { useCollection } from "@/components/admin/entities/hooks";
import { apiRequest } from "@/lib/http/client";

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
    const res = await apiRequest(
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
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan.");
      return;
    }
    setSuccess("Data ekstrakurikuler disimpan.");
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    const res = await apiRequest(`/api/admin/extracurriculars/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Ekstrakurikuler dihapus.");
      load();
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ekstrakurikuler"
        description="Kelola cabang ekstrakurikuler yang telah dikonfirmasi pembina dan jadwalnya."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Ekstrakurikuler</span>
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
            Belum ada data ekstrakurikuler.
          </div>
        ) : (
          items.map((e) => (
            <div
              key={e.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={e.status} />
                  <Badge tone="info">{e.category}</Badge>
                </div>
                <p className="mt-1 font-bold text-ink">{e.name}</p>
                <p className="text-sm text-ink-muted">{e.description}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openForm(e)}>
                  <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(e.id)}>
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
              {editing ? "Edit Ekstrakurikuler" : "Tambah Ekstrakurikuler"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Ekstrakurikuler</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Deskripsi</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Pembina</label>
                  <input
                    value={coachName}
                    onChange={(e) => setCoachName(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Jadwal</label>
                  <input
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Lokasi</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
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
