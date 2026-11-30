"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { apiRequest } from "@/lib/http/client";
import { formatDateId } from "@/lib/utils/date";

interface AuditLogRow {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string;
  summary: string;
  createdAt: string;
}

export function AuditLogsManager() {
  const [items, setItems] = useState<AuditLogRow[]>([]);
  const [entityFilter, setEntityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams({ page: String(page) });
    if (entityFilter) sp.set("entityType", entityFilter);

    apiRequest<{ items: AuditLogRow[]; totalPages: number }>(
      `/api/admin/audit-logs?${sp.toString()}`,
    ).then((res) => {
      if (active && res.ok) {
        setItems(res.data.items);
        setTotalPages(res.data.totalPages);
      }
    });

    return () => {
      active = false;
    };
  }, [page, entityFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Log Aktivitas"
        description="Catatan autentikasi, perubahan status konten, unggahan media, dan pengelolaan akun."
      />
      <div className="rounded-xl border border-border bg-white p-4">
        <select
          value={entityFilter}
          onChange={(e) => {
            setPage(1);
            setEntityFilter(e.target.value);
          }}
          aria-label="Filter tipe entitas"
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">Semua Entitas</option>
          <option value="user">Pengguna / Autentikasi</option>
          <option value="news">Berita</option>
          <option value="page">Halaman</option>
          <option value="media">Media</option>
          <option value="aspiration">Aspirasi</option>
          <option value="site_setting">Pengaturan</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-surface text-ink-muted">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Pelaku</th>
              <th className="px-4 py-3">Aksi</th>
              <th className="px-4 py-3">Ringkasan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                  {formatDateId(log.createdAt, { withTime: true, shortMonth: true })}
                </td>
                <td className="px-4 py-3 font-medium text-ink">
                  {log.actorEmail || "Sistem"}
                </td>
                <td className="px-4 py-3">
                  <code className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">
                    {log.action}
                  </code>
                </td>
                <td className="px-4 py-3 text-ink">{log.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <span className="text-xs text-ink-muted">
            Halaman {page} dari {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}
    </div>
  );
}
