"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";

export interface GalleryPhotoItem {
  id: string;
  mediaId: string;
  altText: string;
  caption: string | null;
}

export function GalleryLightbox({ items }: { items: GalleryPhotoItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length,
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length,
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <figure
            key={item.id}
            className="group overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="relative block aspect-4/3 w-full overflow-hidden bg-brand-50 text-left focus-visible:outline-2"
              aria-label={`Perbesar gambar: ${item.altText}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/media/${item.mediaId}`}
                alt={item.altText}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
              />
              <span className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-900/75 text-white">
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
            {item.caption && (
              <figcaption className="px-4 py-3 text-sm text-ink-muted">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Tampilan penuh: ${activeItem.altText}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-sm font-semibold text-ink">
                Foto {activeIndex + 1} dari {items.length}
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup tampilan penuh"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink hover:bg-brand-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center bg-slate-950 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/media/${activeItem.mediaId}`}
                alt={activeItem.altText}
                className="max-h-[68vh] w-auto object-contain"
              />
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + items.length) % items.length)
                    }
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow hover:bg-white"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % items.length)
                    }
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow hover:bg-white"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            {(activeItem.caption || activeItem.altText) && (
              <div className="border-t border-border bg-white px-5 py-3 text-sm text-ink">
                {activeItem.caption || activeItem.altText}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
