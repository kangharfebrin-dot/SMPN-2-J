import React from "react";
import { ExternalLink, BookOpen, Calendar } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { getSchoolProfile } from "@/lib/content/school-service";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Informasi Akademik",
    description:
      "Kurikulum, program pembelajaran, dan kalender akademik SMP Negeri 2 Juwangi.",
    path: "/akademik",
  });
}

export default async function AkademikPage() {
  const [profile, page] = await Promise.all([
    getSchoolProfile(),
    getPublishedPageBySlug("akademik"),
  ]);

  const hasAcademicMeta =
    Boolean(profile.academic.curriculum) ||
    Boolean(profile.academic.academicCalendarUrl);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Akademik" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Informasi Akademik
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Informasi kurikulum yang berlaku, kegiatan pembelajaran, dan kalender
          akademik resmi SMP Negeri 2 Juwangi.
        </p>
      </div>

      {hasAcademicMeta || page ? (
        <div className="space-y-6">
          {hasAcademicMeta && (
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.academic.curriculum && (
                <div className="rounded-xl border border-border bg-white p-6">
                  <BookOpen className="h-6 w-6 text-brand-700" aria-hidden="true" />
                  <h2 className="mt-3 text-lg font-bold text-ink">
                    Kurikulum Berlaku
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {profile.academic.curriculum}
                  </p>
                </div>
              )}
              {profile.academic.academicCalendarUrl && (
                <div className="rounded-xl border border-border bg-white p-6">
                  <Calendar className="h-6 w-6 text-brand-700" aria-hidden="true" />
                  <h2 className="mt-3 text-lg font-bold text-ink">
                    Kalender Akademik
                  </h2>
                  <a
                    href={profile.academic.academicCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                  >
                    <span>Unduh / Lihat Kalender Akademik</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          )}

          {page && (
            <article
              className="prose-school rounded-xl border border-border bg-white p-6 sm:p-8"
              dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
            />
          )}
        </div>
      ) : (
        <EmptyState
          title="Informasi Kurikulum dan Pembelajaran Menunggu Verifikasi"
          description="Rincian kurikulum, jadwal pembelajaran, serta kalender akademik resmi akan diterbitkan setelah mendapat konfirmasi dan pengesahan dari bidang kurikulum SMP Negeri 2 Juwangi."
          actionLabel="Lihat Pusat Unduhan"
          actionHref="/unduhan"
        />
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/program" variant="outline" size="sm">
          Lihat Program Sekolah
        </ButtonLink>
        <ButtonLink href="/agenda" variant="outline" size="sm">
          Lihat Agenda Kegiatan
        </ButtonLink>
      </div>
    </div>
  );
}
