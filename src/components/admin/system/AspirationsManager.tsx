"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldAlert, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import { apiRequest } from "@/lib/http/client";
import { formatDateId } from "@/lib/utils/date";

interface AspirationRow {
  id: string;
  trackingCode: string;
  senderName: string | null;
  senderRole: string | null;
  senderContact: string | null;
  category: string;
  subject: string;
  message: string;
  status: "new" | "in_review" | "responded" | "archived";
  internalNotes: string | null;
  anonymizedAt: string | null;
  createdAt: string;
}

export function AspirationsManager({ permissions }: { permissions: string[] }) {
  const [items, setItems] = useState<AspirationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const canManage = permissions.includes("aspirations.manage");

  const load = useCallback(async () => {
    const res = await apiRequest<{ items: AspirationRow[] }>("/api/admin/aspirations");
    if (res.ok) setItems(res.data.items);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ items: AspirationRow[] }>("/api/admin/aspirations").then((res) => {
      if (active && res.ok) setItems(res.data.items);
    });
    return () => {
      active = false;
    };
  }, []);

  async function updateAspiration(
    id: string,
    payload: {
      status: AspirationRow["status"];
      internalNotes?: string;
      anonymize?: boolean;
    },
  ) {
    setError(null);
    const res = await apiRequest(`/api/admin/aspirations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setError(res.error || "Gagal memperbarui aspirasi.");
      return;
    }
    setSuccess("Status aspirasi diperbarui.");
    load();
  }

  async function remove(id: string) {
    const res = await apiRequest(`/api/admin/aspirations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Aspirasi dihapus permanen sesuai kebijakan retensi.");
      load();
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kotak Masuk Aspirasi"
        description="Aspirasi publik bersifat rahasia internal. Gunakan tombol anonimisasi jika masa retensi identitas pengirim berakhir."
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
            Belum ada aspirasi masuk.
          </div>
        ) : (
          items.map((a) => (
            <div key={a.id} className="rounded-xl border border-border bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{a.trackingCode}</Badge>
                  <Badge
                    tone={
                      a.status === "new"
                        ? "warning"
                        : a.status === "responded"
                          ? "success"
                          : "neutral"
                    }
                  >
                    {a.status}
                  </Badge>
                  <span className="text-xs font-semibold text-brand-700">{a.category}</span>
                  {a.anonymizedAt && <Badge tone="neutral">Identitas Dianonimkan</Badge>}
                </div>
                <span className="text-xs text-ink-muted">
                  {formatDateId(a.createdAt, { withTime: true })}
                </span>
              </div>
              <h2 className="mt-2 font-bold text-ink">{a.subject}</h2>
              <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{a.message}</p>
              <p className="mt-2 text-xs text-ink-muted">
                Pengirim: {a.senderName || "Anonim"} ({a.senderRole || "-"}) • Kontak:{" "}
                {a.senderContact || "-"}
              </p>

              {canManage && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateAspiration(a.id, { status: "in_review" })}
                  >
                    Tandai Ditinjau
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => updateAspiration(a.id, { status: "responded" })}
                  >
                    Tandai Ditindaklanjuti
                  </Button>
                  {!a.anonymizedAt && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateAspiration(a.id, { status: a.status, anonymize: true })
                      }
                    >
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anonimkan Pengirim</span>
                    </Button>
                  )}
                  <Button size="sm" variant="danger" onClick={() => remove(a.id)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
