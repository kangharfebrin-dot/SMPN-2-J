import React from "react";
import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
        <SearchX className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
        404 — Halaman Tidak Ditemukan
      </p>
      <h1 className="mt-2 text-3xl font-bold text-ink">
        Halaman yang Anda cari belum tersedia
      </h1>
      <p className="mt-3 text-base text-ink-muted">
        Alamat tautan mungkin telah berubah atau halaman tersebut belum diterbitkan
        oleh pengelola SMP Negeri 2 Juwangi.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/" variant="primary">
          Kembali ke Beranda
        </ButtonLink>
        <ButtonLink href="/cari" variant="outline">
          Cari Informasi
        </ButtonLink>
      </div>
    </main>
  );
}
