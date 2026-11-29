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

interface EventRow {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string | null;
  startAt: string;
  endAt: string | null;
  isAllDay: boolean;
  eventStatus: "upcoming" | "ongoing" | "completed" | "cancelled";
  status: ContentStatusValue;
}

export function EventsManager({ permissions }: { permissions: string[] }) {
  const [items, setItems] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EventRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("sekolah");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [eventStatus, setEventStatus] = useState<EventRow["eventStatus"]>("upcoming");

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/events");
      const json = await res.json();
      if (res.ok && json.ok) setItems(json.data.items);
      else setError(json.error || "Gagal memuat agenda.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/events")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json.ok) setItems(json.data.items);
        else setError(json.error || "Gagal memuat agenda.");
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
    setCategory("sekolah");
    setDescription("");
    setLocation("");
    setStartAt("");
    setEndAt("");
    setEventStatus("upcoming");
    setModalOpen(true);
  }

  function openEdit(item: EventRow) {
    setEditing(item);
    setTitle(item.title);
    setCategory(item.category);
    setDescription(item.description);
    setLocation(item.location ?? "");
    setStartAt(item.startAt.slice(0, 16));
    setEndAt(item.endAt ? item.endAt.slice(0, 16) : "");
    setEventStatus(item.eventStatus);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(
        editing ? `/api/admin/events/${editing.id}` : "/api/admin/events",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            category,
            description,
            location: location || null,
            startAt: new Date(startAt).toISOString(),
            endAt: endAt ? new Date(endAt).toISOString() : null,
            eventStatus,
          }),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal menyimpan agenda.");
        return;
      }
      setSuccess("Agenda berhasil disimpan.");
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(id: string, to: ContentStatusValue) {
    const res = await fetch(`/api/admin/events/${id}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Gagal mengubah status.");
      return;
    }
    setSuccess(`Status agenda diperbarui ke "${to}".`);
    await loadData();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSuccess("Agenda dihapus.");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manajemen Agenda Sekolah"
        description="Kelola jadwal kegiatan sekolah yang tampil pada daftar dan kalender publik."
        actions={
          permissions.includes("events.create") ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Agenda</span>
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
          Memuat agenda...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Belum ada agenda.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const transitions = getAvailableTransitions("events", item.status, permissions);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs font-semibold text-brand-700">
                        {formatDateId(item.startAt, { withTime: true })}
                      </span>
                      {item.location && (
                        <span className="text-xs text-ink-muted">• {item.location}</span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-ink">{item.title}</h2>
                    <p className="mt-1 text-sm text-ink-muted">{item.description}</p>
                  </div>
                  {permissions.includes("events.manage") && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                        <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  )}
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
          aria-label="Editor Agenda"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-xl font-bold text-ink">
              {editing ? "Edit Agenda" : "Tambah Agenda Baru"}
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label htmlFor="ev-title" className="mb-1 block text-sm font-semibold">
                  Nama Kegiatan
                </label>
                <input
                  id="ev-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ev-start" className="mb-1 block text-sm font-semibold">
                    Mulai
                  </label>
                  <input
                    id="ev-start"
                    type="datetime-local"
                    required
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ev-end" className="mb-1 block text-sm font-semibold">
                    Selesai (opsional)
                  </label>
                  <input
                    id="ev-end"
                    type="datetime-local"
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ev-loc" className="mb-1 block text-sm font-semibold">
                    Lokasi
                  </label>
                  <input
                    id="ev-loc"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ev-status" className="mb-1 block text-sm font-semibold">
                    Status Pelaksanaan
                  </label>
                  <select
                    id="ev-status"
                    value={eventStatus}
                    onChange={(e) => setEventStatus(e.target.value as never)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <option value="upcoming">Akan Datang</option>
                    <option value="ongoing">Berlangsung</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="ev-desc" className="mb-1 block text-sm font-semibold">
                  Deskripsi Kegiatan
                </label>
                <textarea
                  id="ev-desc"
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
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
