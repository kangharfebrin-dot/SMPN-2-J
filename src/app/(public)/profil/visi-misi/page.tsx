import React from "react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSchoolProfile } from "@/lib/content/school-service";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Visi, Misi, dan Tujuan",
    description: "Visi, misi, dan tujuan resmi SMP Negeri 2 Juwangi.",
    path: "/profil/visi-misi",
  });
}

export default async function ProfilVisiMisiPage() {
  const [profile, page] = await Promise.all([
    getSchoolProfile(),
    getPublishedPageBySlug("profil-visi-misi"),
  ]);

  const hasCanonicalVision =
    Boolean(profile.academic.vision) ||
    profile.academic.mission.length > 0 ||
    profile.academic.goals.length > 0;

  return (
    <ProfileSubpageShell
      title="Visi, Misi, dan Tujuan"
      description="Landasan cita-cita dan arah penyelenggaraan pendidikan SMP Negeri 2 Juwangi."
      currentHref="/profil/visi-misi"
    >
      {hasCanonicalVision || page ? (
        <div className="space-y-6">
          {profile.academic.vision && (
            <section className="rounded-xl border border-brand-200 bg-brand-50 p-6">
              <h2 className="text-lg font-bold text-ink">Visi Sekolah</h2>
              <p className="mt-2 text-base font-medium leading-relaxed text-ink">
                “{profile.academic.vision}”
              </p>
            </section>
          )}
          {profile.academic.mission.length > 0 && (
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="text-lg font-bold text-ink">Misi Sekolah</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-muted">
                {profile.academic.mission.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ol>
            </section>
          )}
          {profile.academic.goals.length > 0 && (
            <section className="rounded-xl border border-border bg-white p-6">
              <h2 className="text-lg font-bold text-ink">Tujuan Sekolah</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-muted">
                {profile.academic.goals.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
              </ul>
            </section>
          )}
          {page && (
            <article
              className="prose-school rounded-xl border border-border bg-white p-6"
              dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
            />
          )}
        </div>
      ) : (
        <EmptyState
          title="Visi, Misi, dan Tujuan Belum Diterbitkan"
          description="Rumusan resmi visi, misi, dan tujuan SMP Negeri 2 Juwangi sedang menunggu konfirmasi dan penerbitan oleh pengelola sekolah melalui CMS."
        />
      )}
    </ProfileSubpageShell>
  );
}
