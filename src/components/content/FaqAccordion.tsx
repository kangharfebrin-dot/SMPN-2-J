"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { clsx } from "clsx";

export interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  category: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("semua");
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ["semua", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const catOk =
        selectedCategory === "semua" || item.category === selectedCategory;
      const searchOk =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answerHtml.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [items, search, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <label htmlFor="faq-search" className="sr-only">
            Cari pertanyaan
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="faq-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari topik pertanyaan (misal: PPDB, lokasi, jam layanan)..."
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-700 focus:outline-none"
          />
        </div>
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={clsx(
                  "rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors",
                  selectedCategory === cat
                    ? "bg-brand-700 text-white"
                    : "bg-brand-50 text-ink hover:bg-brand-100",
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-sm text-ink-muted">
          Tidak ada pertanyaan yang cocok dengan pencarian Anda.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-base font-semibold text-ink hover:bg-brand-50/50"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={clsx(
                        "h-5 w-5 shrink-0 text-brand-700 transition-transform",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    className="border-t border-border px-5 py-4"
                  >
                    <div
                      className="prose-school text-sm"
                      dangerouslySetInnerHTML={{ __html: item.answerHtml }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
