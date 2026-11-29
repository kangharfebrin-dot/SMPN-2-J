import React from "react";
import { ExternalLink, FileCheck2, Calendar, ClipboardList, Info } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { getPublishedPpdbInfo } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Informasi PPDB",
    description:
      "Pusat informasi resmi Penerimaan Peserta Didik Baru (PPDB) SMP Negeri 2 Juwangi.",
    path: "/ppdb",
  });
}

export default async function PpdbPage() {
  const ppdb = await getPublishedPpdbInfo();
  const isPublished = ppdb && ppdb.status === "published";

  const requirements = Array.isArray(ppdb?.requirementsJson)
    ? (ppdb.requirementsJson as string[])
    : [];
  const schedule = Array.isArray(ppdb?.scheduleJson)
    ? (ppdb.scheduleJson as Array<{ stage: string; dateRange: string; note?: string }>)
    : [];
  const flowSteps = Array.isArray(ppdb?.flowStepsJson)
    ? (ppdb.flowStepsJson as Array<{ stepNumber: number; title: string; description: string }>)
    : [];
  const requiredDocs = Array.isArray(ppdb?.requiredDocumentsJson)
    ? (ppdb.requiredDocumentsJson as string[])
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Informasi PPDB" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={isPublished && ppdb?.isActivePeriod ? "success" : "info"} withDot>
            {isPublished && ppdb?.isActivePeriod
              ? `Periode Aktif ${ppdb.academicYear ?? ""}`
              : "Pusat Informasi Resmi"}
          </Badge>
        </div>
        <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
          Informasi Penerimaan Peserta Didik Baru (PPDB)
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Halaman ini hanya menampilkan ketentuan, persyaratan, jadwal, dan
          tautan pendaftaran resmi yang telah disahkan oleh pihak berwenang dan
          SMP Negeri 2 Juwangi.
        </p>
      </div>

      {!isPublished ? (
        <div className="space-y-6">
          <EmptyState
            title="Informasi PPDB Periode Berjalan Belum Diterbitkan"
            description="Jadwal, persyaratan, kuota, dan tautan portal pendaftaran resmi pemerintah daerah belum diaktifkan oleh pengelola sekolah. Website tidak membuat atau mengumpulkan berkas pendaftaran secara mandiri tanpa pengesahan resmi."
            actionLabel="Hubungi / Kirim Pertanyaan"
            actionHref="/aspirasi"
          />
          <div className="rounded-xl border border-brand-200 bg-brand-50 p-5 text-sm text-ink-muted">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <Info className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <span>Catatan Penting untuk Calon Siswa dan Orang Tua</span>
            </p>
            <p className="mt-1.5 leading-relaxed">
              Seluruh informasi resmi PPDB SMP Negeri di Kabupaten Boyolali mengacu
              pada petunjuk teknis pemerintah daerah serta pengumuman resmi dari
              sekolah.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {(ppdb.officialRegistrationUrl || ppdb.officialInfoUrl) && (
            <section className="rounded-2xl border border-brand-200 bg-brand-50 p-6">
              <h2 className="text-lg font-bold text-ink">
                Kanal Resmi Pemerintah Daerah / Sekolah
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Gunakan tautan resmi berikut untuk mengakses informasi maupun
                pendaftaran PPDB:
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {ppdb.officialRegistrationUrl && (
                  <a
                    href={ppdb.officialRegistrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    <span>Portal Pendaftaran Resmi</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {ppdb.officialInfoUrl && (
                  <a
                    href={ppdb.officialInfoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-100"
                  >
                    <span>Ketentuan & Juknis Resmi</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </section>
          )}

          {ppdb.overviewHtml && (
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="mb-3 text-xl font-bold text-ink">
                Ketentuan Umum {ppdb.academicYear ?? ""}
              </h2>
              <div
                className="prose-school"
                dangerouslySetInnerHTML={{ __html: ppdb.overviewHtml }}
              />
            </section>
          )}

          {schedule.length > 0 && (
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
                <Calendar className="h-5 w-5 text-brand-700" aria-hidden="true" />
                <span>Jadwal Resmi PPDB</span>
              </h2>
              <div className="mt-4 divide-y divide-border">
                {schedule.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-ink">{item.stage}</p>
                      {item.note && (
                        <p className="text-xs text-ink-muted">{item.note}</p>
                      )}
                    </div>
                    <Badge tone="info">{item.dateRange}</Badge>
                  </div>
                ))}
              </div>
            </section>
          )}

          {flowSteps.length > 0 && (
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
                <ClipboardList className="h-5 w-5 text-brand-700" aria-hidden="true" />
                <span>Alur Pendaftaran</span>
              </h2>
              <ol className="mt-4 space-y-3">
                {flowSteps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="flex gap-4 rounded-xl border border-border bg-surface p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                      {step.stepNumber}
                    </span>
                    <div>
                      <h3 className="font-bold text-ink">{step.title}</h3>
                      <p className="mt-1 text-sm text-ink-muted">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(requirements.length > 0 || requiredDocs.length > 0) && (
            <div className="grid gap-6 md:grid-cols-2">
              {requirements.length > 0 && (
                <section className="rounded-xl border border-border bg-white p-6">
                  <h2 className="text-lg font-bold text-ink">Persyaratan</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-muted">
                    {requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </section>
              )}
              {requiredDocs.length > 0 && (
                <section className="rounded-xl border border-border bg-white p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                    <FileCheck2 className="h-5 w-5 text-brand-700" aria-hidden="true" />
                    <span>Dokumen yang Diperlukan</span>
                  </h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-muted">
                    {requiredDocs.map((doc, idx) => (
                      <li key={idx}>{doc}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          {ppdb.contactInfo && (
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="text-lg font-bold text-ink">Kontak Layanan PPDB</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-ink-muted">
                {ppdb.contactInfo}
              </p>
            </section>
          )}

          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/faq" variant="outline" size="sm">
              Lihat Pertanyaan Umum (FAQ)
            </ButtonLink>
            <ButtonLink href="/kontak" variant="outline" size="sm">
              Lokasi & Kontak Sekolah
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
