"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SchoolEmblem } from "@/components/ui/SchoolEmblem";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal masuk. Periksa email dan kata sandi Anda.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Koneksi gagal saat mencoba masuk.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <SchoolEmblem schoolName="SMP Negeri 2 Juwangi" className="h-11 w-11" />
          <div>
            <h1 className="font-heading text-xl font-bold text-ink">
              Portal Pengelola CMS
            </h1>
            <p className="text-xs text-ink-muted">
              SMP Negeri 2 Juwangi (NPSN 20308482)
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Email Pengelola
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@sekolah.sch.id"
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
            />
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Masuk ke Dashboard</span>
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
          <Link href="/admin/lupa-password" className="font-semibold text-brand-700 hover:underline">
            Lupa kata sandi?
          </Link>
          <Link href="/" className="text-ink-muted hover:text-ink hover:underline">
            ← Kembali ke Website
          </Link>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-ink-muted">
          <Lock className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
          <span>Akses dilindungi oleh sesi terenkripsi HttpOnly dan pencatatan audit.</span>
        </p>
      </div>
    </main>
  );
}
