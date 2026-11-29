import React from "react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <span className="sr-only">Memuat konten halaman...</span>
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-brand-100" />
        <div className="h-44 w-full animate-pulse rounded-2xl bg-white border border-border" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-36 animate-pulse rounded-xl bg-white border border-border" />
          <div className="h-36 animate-pulse rounded-xl bg-white border border-border" />
          <div className="h-36 animate-pulse rounded-xl bg-white border border-border" />
        </div>
      </div>
    </div>
  );
}
