"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { AdminAlert, AdminPageHeader } from "@/components/admin/AdminUi";
import { apiRequest } from "@/lib/http/client";

interface PpdbData {
  academicYear: string | null;
  isActivePeriod: boolean;
  overviewHtml: string | null;
  requirementsJson: string[];
  requiredDocumentsJson: string[];
  scheduleJson: Array<{ stage: string; dateRange: string; note?: string }>;
  flowStepsJson: Array<{ title: string; description: string }>;
  officialInfoUrl: string | null;
  officialRegistrationUrl: string | null;
  contactInfo: string | null;
  status: string;
}

export function PpdbManager() {
  const [academicYear, setAcademicYear] = useState("");
  const [isActivePeriod, setIsActivePeriod] = useState(false);
  const [overviewHtml, setOverviewHtml] = useState("");
  const [requirementsText, setRequirementsText] = useState("");
  const [requiredDocsText, setRequiredDocsText] = useState("");
  const [scheduleText, setScheduleText] = useState("");
  const [flowText, setFlowText] = useState("");
  const [officialInfoUrl, setOfficialInfoUrl] = useState("");
  const [officialRegistrationUrl, setOfficialRegistrationUrl] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<PpdbData | null>("/api/admin/ppdb").then((res) => {
      if (!res.ok) {
        setError("Gagal memuat konfigurasi PPDB.");
        return;
      }
      if (!res.data) return;
      const d = res.data;
      setAcademicYear(d.academicYear ?? "");
      setIsActivePeriod(Boolean(d.isActivePeriod));
      setOverviewHtml(d.overviewHtml ?? "");
      setRequirementsText(Array.isArray(d.requirementsJson) ? d.requirementsJson.join("\n") : "");
      setRequiredDocsText(
        Array.isArray(d.requiredDocumentsJson) ? d.requiredDocumentsJson.join("\n") : "",
      );
      setScheduleText(
        Array.isArray(d.scheduleJson)
          ? d.scheduleJson
              .map(
                (s) => `${s.stage} | ${s.dateRange}${s.note ? ` | ${s.note}` : ""}`,
              )
              .join("\n")
          : "",
      );
      setFlowText(
        Array.isArray(d.flowStepsJson)
          ? d.flowStepsJson.map((s) => `${s.title} | ${s.description}`).join("\n")
          : "",
      );
      setOfficialInfoUrl(d.officialInfoUrl ?? "");
      setOfficialRegistrationUrl(d.officialRegistrationUrl ?? "");
      setContactInfo(d.contactInfo ?? "");
      setStatus(d.status === "published" ? "published" : "draft");
    });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const scheduleJson = scheduleText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [stage = "", dateRange = "", note = ""] = line.split("|").map((p) => p.trim());
        return { stage, dateRange, note };
      })
      .filter((s) => s.stage && s.dateRange);

    const flowStepsJson = flowText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const [title = "", description = ""] = line.split("|").map((p) => p.trim());
        return { stepNumber: idx + 1, title, description: description || title };
      })
      .filter((s) => s.title);

    try {
      const res = await apiRequest("/api/admin/ppdb", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          academicYear: academicYear || null,
          isActivePeriod,
          overviewHtml: overviewHtml || null,
          requirementsJson: requirementsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          requiredDocumentsJson: requiredDocsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          scheduleJson,
          flowStepsJson,
          officialInfoUrl: officialInfoUrl || null,
          officialRegistrationUrl: officialRegistrationUrl || null,
          contactInfo: contactInfo || null,
          status,
        }),
      });
      if (!res.ok) {
        setError(res.error || "Gagal menyimpan PPDB.");
        return;
      }
      setSuccess("Informasi resmi PPDB berhasil disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Informasi PPDB"
        description="Isi hanya dengan ketentuan, jadwal, dan tautan pendaftaran resmi yang telah disahkan sekolah/pemerintah daerah."
      />
      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError(null);
          setSuccess(null);
        }}
      />
      <form
        onSubmit={save}
        className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-2xs"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Tahun Ajaran (mis. 2026/2027)
            </label>
            <input
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Status Publikasi</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as never)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="draft">Draft (Sembunyikan di Publik)</option>
              <option value="published">Terbit (Tampilkan di /ppdb)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 pt-5 text-sm font-semibold">
            <input
              type="checkbox"
              checked={isActivePeriod}
              onChange={(e) => setIsActivePeriod(e.target.checked)}
              className="h-4 w-4 accent-brand-700"
            />
            <span>Periode Pendaftaran Sedang Aktif</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              URL Portal Pendaftaran Resmi Pemda
            </label>
            <input
              type="url"
              value={officialRegistrationUrl}
              onChange={(e) => setOfficialRegistrationUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              URL Informasi / Juknis Resmi
            </label>
            <input
              type="url"
              value={officialInfoUrl}
              onChange={(e) => setOfficialInfoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Ketentuan Umum (HTML)</label>
          <textarea
            rows={4}
            value={overviewHtml}
            onChange={(e) => setOverviewHtml(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Persyaratan (satu per baris)
            </label>
            <textarea
              rows={4}
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Dokumen yang Diperlukan (satu per baris)
            </label>
            <textarea
              rows={4}
              value={requiredDocsText}
              onChange={(e) => setRequiredDocsText(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Jadwal (format per baris: Tahap | Tanggal | Catatan)
            </label>
            <textarea
              rows={4}
              value={scheduleText}
              onChange={(e) => setScheduleText(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Alur Pendaftaran (format per baris: Judul | Deskripsi)
            </label>
            <textarea
              rows={4}
              value={flowText}
              onChange={(e) => setFlowText(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            Kontak Bantuan Resmi PPDB
          </label>
          <textarea
            rows={2}
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>

        <Button type="submit" loading={saving}>
          Simpan Konfigurasi PPDB
        </Button>
      </form>
    </div>
  );
}
