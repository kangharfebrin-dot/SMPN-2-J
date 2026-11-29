import React from "react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSchoolProfile } from "@/lib/content/school-service";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Kepala Sekolah",
    description: "Profil dan sambutan Kepala SMP Negeri 2 Juwangi.",
    path: "/profil/kepala-sekolah",
  });
}

export default async function ProfilKepalaSekolahPage() {
  const [profile, page] = await Promise.all([
    getSchoolProfile(),
    getPublishedPageBySlug("profil-kepala-sekolah"),
  ]);

  const hasLeader = Boolean(profile.leadership.principalName);

  return (
    <ProfileSubpageShell
      title="Kepala Sekolah"
      description="Profil dan sambutan resmi pimpinan SMP Negeri 2 Juwangi."
      currentHref="/profil/kepala-sekolah"
    >
      {hasLeader || page ? (
        <div className="space-y-6 rounded-xl border border-border bg-white p-6 sm:p-8">
          {hasLeader && (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              {profile.leadership.principalPhotoMediaId && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${profile.leadership.principalPhotoMediaId}`}
                  alt={`Foto ${profile.leadership.principalName}`}
                  className="h-48 w-40 shrink-0 rounded-xl object-cover"
                />
              )}
              <div>
                <h2 className="text-2xl font-bold text-ink">
                  {profile.leadership.principalName}
                </h2>
                <p className="text-sm font-semibold text-brand-700">
                  {profile.leadership.principalTitle}
                </p>
                {profile.leadership.principalWelcome && (
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                    {profile.leadership.principalWelcome}
                  </p>
                )}
              </div>
            </div>
          )}
          {page && (
            <article
              className="prose-school"
              dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
            />
          )}
        </div>
      ) : (
        <EmptyState
          title="Data Kepala Sekolah Menunggu Konfirmasi"
          description="Nama, jabatan, foto resmi, dan sambutan Kepala Sekolah hanya akan ditampilkan setelah diverifikasi dan disetujui oleh pihak SMP Negeri 2 Juwangi."
        />
      )}
    </ProfileSubpageShell>
  );
}
