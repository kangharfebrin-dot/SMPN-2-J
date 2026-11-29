"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Reset kata sandi gagal.");
        return;
      }
      setDone(true);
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
          Tetapkan Kata Sandi Baru
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Gunakan token satu kali yang diterbitkan oleh Super Admin atau email reset.
        </p>

        {error && (
          <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {done ? (
          <div role="status" className="mt-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>Kata sandi berhasil diperbarui dan seluruh sesi lama telah dicabut.</span>
            </div>
            <Link href="/admin/login" className="inline-block font-semibold text-brand-700 underline">
              Masuk dengan kata sandi baru →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="rp-token" className="mb-1.5 block text-sm font-semibold text-ink">
                Token Reset
              </label>
              <input
                id="rp-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 font-mono text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="rp-pass" className="mb-1.5 block text-sm font-semibold text-ink">
                Kata Sandi Baru (min. 12 karakter, huruf besar/kecil, angka, simbol)
              </label>
              <input
                id="rp-pass"
                type="password"
                required
                minLength={12}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Simpan Kata Sandi Baru
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
