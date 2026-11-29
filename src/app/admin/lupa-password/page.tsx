"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function LupaPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResultMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Permintaan gagal.");
        return;
      }
      setResultMessage(json.data.message);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-surface px-4 py-12"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-heading text-xl font-bold text-ink">
          Pengaturan Ulang Kata Sandi
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Masukkan email pengelola akun untuk memeriksa opsi pemulihan akses.
        </p>

        {error && (
          <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {resultMessage && (
          <div role="status" className="mt-4 flex gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3.5 text-sm text-ink">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-brand-700" aria-hidden="true" />
            <span>{resultMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="fp-email" className="mb-1.5 block text-sm font-semibold text-ink">
              Email Akun
            </label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
          <Button type="submit" loading={loading} className="w-full">
            Kirim Permintaan
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
          <Link href="/admin/reset-password" className="font-semibold text-brand-700 hover:underline">
            Sudah punya token reset?
          </Link>
          <Link href="/admin/login" className="text-ink-muted hover:underline">
            Kembali ke Login
          </Link>
        </div>
      </div>
    </main>
  );
}
