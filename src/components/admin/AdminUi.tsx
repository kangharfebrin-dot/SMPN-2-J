"use client";

import React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  CONTENT_STATUS_META,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";

export function StatusBadge({ status }: { status: string }) {
  const meta = CONTENT_STATUS_META[status as ContentStatusValue] ?? {
    label: status,
    tone: "neutral" as const,
  };
  return (
    <Badge tone={meta.tone} withDot>
      {meta.label}
    </Badge>
  );
}

export function AdminAlert({
  error,
  success,
  onClear,
}: {
  error: string | null;
  success: string | null;
  onClear?: () => void;
}) {
  if (!error && !success) return null;
  return (
    <div className="space-y-2">
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{error}</span>
          </div>
          {onClear && (
            <button type="button" onClick={onClear} aria-label="Tutup pesan">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{success}</span>
          </div>
          {onClear && (
            <button type="button" onClick={onClear} aria-label="Tutup pesan">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-ink-muted">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
