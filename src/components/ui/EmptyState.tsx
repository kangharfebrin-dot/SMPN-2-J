import React from "react";
import { Inbox, AlertTriangle } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-8 text-center shadow-xs">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-lg text-sm text-ink-muted">
        {description}
      </p>
      {actionLabel && actionHref && (
        <div className="mt-5">
          <ButtonLink href={actionHref} variant="outline" size="sm">
            {actionLabel}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Gagal Memuat Informasi",
  description = "Terjadi kendala saat mengambil data. Silakan muat ulang halaman beberapa saat lagi.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50/60 p-6 text-center"
    >
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-red-950">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-red-900">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-900 hover:bg-red-50"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}
