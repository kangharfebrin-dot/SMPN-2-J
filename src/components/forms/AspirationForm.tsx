"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function AspirationForm() {
  const [senderName, setSenderName] = useState("");
  const [senderRole, setSenderRole] = useState("masyarakat");
  const [senderContact, setSenderContact] = useState("");
  const [category, setCategory] = useState("informasi_sekolah");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/aspirations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderRole,
          senderContact,
          category,
          subject,
          message,
          privacyAccepted,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Gagal mengirim aspirasi. Periksa kembali isian Anda.");
        return;
      }

      setTrackingCode(data.data.trackingCode);
      setSenderName("");
      setSenderContact("");
      setSubject("");
      setMessage("");
      setPrivacyAccepted(false);
    } catch {
      setError("Koneksi terputus saat mengirim aspirasi. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (trackingCode) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="font-heading text-xl font-bold">
              Aspirasi Berhasil Dikirim
            </h2>
            <p className="text-sm leading-relaxed">
              Terima kasih telah menyampaikan masukan kepada SMP Negeri 2 Juwangi.
              Pesan Anda tidak dipublikasikan secara otomatis dan hanya ditinjau oleh
              pengelola berwenang sekolah.
            </p>
            <div className="rounded-lg border border-emerald-300 bg-white px-4 py-3 text-sm">
              <span className="text-ink-muted">Kode Pencatatan: </span>
              <strong className="font-mono text-brand-700">{trackingCode}</strong>
            </div>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTrackingCode(null)}
              >
                Kirim Aspirasi Lainnya
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border bg-white p-6 shadow-2xs sm:p-8"
      noValidate
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Honeypot anti-spam */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="asp-website">Jangan isi kolom ini</label>
        <input
          id="asp-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="asp-role"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Peran Pengirim
          </label>
          <select
            id="asp-role"
            value={senderRole}
            onChange={(e) => setSenderRole(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
          >
            <option value="masyarakat">Masyarakat Umum</option>
            <option value="orang_tua">Orang Tua / Wali</option>
            <option value="calon_siswa">Calon Siswa</option>
            <option value="siswa">Siswa</option>
            <option value="alumni">Alumni</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="asp-category"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Kategori Topik <span className="text-red-700">*</span>
          </label>
          <select
            id="asp-category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
          >
            <option value="informasi_sekolah">Informasi Sekolah</option>
            <option value="ppdb">Informasi PPDB</option>
            <option value="pembelajaran">Pembelajaran & Program</option>
            <option value="fasilitas">Fasilitas Sekolah</option>
            <option value="pelayanan">Pelayanan Publik / Aksesibilitas</option>
            <option value="koreksi_data_privasi">Permintaan Koreksi Data / Foto</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="asp-name"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Nama (Opsional)
          </label>
          <input
            id="asp-name"
            type="text"
            maxLength={120}
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Boleh dikosongkan"
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="asp-contact"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Email / Kontak Tindak Lanjut (Opsional)
          </label>
          <input
            id="asp-contact"
            type="text"
            maxLength={120}
            value={senderContact}
            onChange={(e) => setSenderContact(e.target.value)}
            placeholder="Jika ingin mendapat balasan"
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="asp-subject"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Subjek Aspirasi <span className="text-red-700">*</span>
        </label>
        <input
          id="asp-subject"
          type="text"
          required
          minLength={5}
          maxLength={160}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ringkasan singkat masukan atau pertanyaan Anda"
          className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="asp-message"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Isi Pesan / Aspirasi <span className="text-red-700">*</span>
        </label>
        <textarea
          id="asp-message"
          required
          minLength={15}
          maxLength={3000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tuliskan aspirasi, saran, atau pertanyaan Anda secara sopan. Jangan mencantumkan NIK, NISN, atau data pribadi sensitif siswa."
          className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-brand-700 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 text-xs text-ink-muted">
        <p className="font-semibold text-ink">Pemberitahuan Privasi</p>
        <p className="mt-1 leading-relaxed">
          Data yang Anda kirim hanya digunakan untuk peninjauan internal sekolah dan
          tidak ditampilkan secara publik. Jangan menyertakan data pribadi sensitif
          (NIK, NISN, alamat rumah siswa). Baca{" "}
          <Link href="/kebijakan-privasi" className="font-semibold text-brand-700 underline">
            Kebijakan Privasi
          </Link>
          .
        </p>
        <label className="mt-3 flex items-start gap-2.5 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            required
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-border accent-brand-700"
          />
          <span>
            Saya memahami dan menyetujui pemrosesan pesan ini sesuai kebijakan privasi
            website sekolah.
          </span>
        </label>
      </div>

      <div>
        <Button type="submit" loading={submitting} size="lg">
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Kirim Aspirasi</span>
        </Button>
      </div>
    </form>
  );
}
