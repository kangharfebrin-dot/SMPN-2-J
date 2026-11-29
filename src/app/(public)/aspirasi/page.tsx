import React from "react";
import { ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AspirationForm } from "@/components/forms/AspirationForm";
import { buildPageMetadata } from "@/lib/seo/metadata";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Formulir Aspirasi",
    description:
      "Sampaikan aspirasi, saran, pertanyaan, atau permintaan koreksi data kepada pengelola resmi SMP Negeri 2 Juwangi.",
    path: "/aspirasi",
  });
}

export default function AspirasiPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Aspirasi" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Aspirasi dan Layanan Informasi
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Sampaikan masukan, pertanyaan informasi sekolah, atau permintaan
          koreksi/penurunan dokumentasi secara langsung kepada pengelola resmi
          SMP Negeri 2 Juwangi.
        </p>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-ink">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
        <p>
          Pesan yang dikirim melalui formulir ini <strong>tidak ditampilkan ke publik</strong> dan hanya dapat ditinjau oleh petugas sekolah yang berwenang.
        </p>
      </div>

      <AspirationForm />
    </div>
  );
}
