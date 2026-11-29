"use client";

import React, { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[APP_ERROR_BOUNDARY]", error.message);
  }, [error]);

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-ink">
        Terjadi Gangguan Saat Memuat Halaman
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Mohon maaf atas ketidaknyamanan ini. Silakan coba muat ulang halaman atau
        kembali ke beranda.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset} variant="primary">
          Muat Ulang Halaman
        </Button>
        <ButtonLink href="/" variant="outline">
          Ke Beranda
        </ButtonLink>
      </div>
    </main>
  );
}
