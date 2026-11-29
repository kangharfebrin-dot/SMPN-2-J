import React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  currentPage,
  totalPages,
  buildHref,
}: {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  return (
    <nav
      aria-label="Navigasi halaman"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-ink hover:bg-brand-50"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-slate-50 px-3 py-2 text-sm font-medium text-slate-400"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </span>
      )}

      {pages.map((page) =>
        page === currentPage ? (
          <span
            key={page}
            aria-current="page"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg bg-brand-700 px-3 py-2 text-sm font-semibold text-white"
          >
            {page}
          </span>
        ) : (
          <Link
            key={page}
            href={buildHref(page)}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-ink hover:bg-brand-50"
          >
            {page}
          </Link>
        ),
      )}

      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-ink hover:bg-brand-50"
        >
          <span>Berikutnya</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-slate-50 px-3 py-2 text-sm font-medium text-slate-400"
        >
          <span>Berikutnya</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
