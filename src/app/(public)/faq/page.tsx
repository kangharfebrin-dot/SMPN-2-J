import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { FaqAccordion } from "@/components/content/FaqAccordion";
import { listPublishedFaqs } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Pertanyaan yang Sering Diajukan (FAQ)",
    description:
      "Jawaban atas pertanyaan umum seputar SMP Negeri 2 Juwangi.",
    path: "/faq",
  });
}

export default async function FaqPage() {
  const items = await listPublishedFaqs();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "FAQ" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Pertanyaan yang Sering Diajukan (FAQ)
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Daftar pertanyaan dan jawaban resmi yang telah disetujui pihak SMP
          Negeri 2 Juwangi.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Belum Ada Daftar FAQ yang Diterbitkan"
          description="Pertanyaan umum beserta jawaban resmi sekolah akan ditampilkan di sini setelah dilengkapi dan diterbitkan melalui CMS."
          actionLabel="Ajukan Pertanyaan via Aspirasi"
          actionHref="/aspirasi"
        />
      ) : (
        <FaqAccordion
          items={items.map((f) => ({
            id: f.id,
            question: f.question,
            answerHtml: f.answerHtml,
            category: f.category,
          }))}
        />
      )}
    </div>
  );
}
