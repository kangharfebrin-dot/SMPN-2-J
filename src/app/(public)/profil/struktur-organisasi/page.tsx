import React from "react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSchoolProfile } from "@/lib/content/school-service";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Struktur Organisasi",
    description: "Susunan organisasi resmi SMP Negeri 2 Juwangi.",
    path: "/profil/struktur-organisasi",
  });
}

export default async function ProfilStrukturOrganisasiPage() {
  const [profile, page] = await Promise.all([
    getSchoolProfile(),
    getPublishedPageBySlug("profil-struktur-organisasi"),
  ]);

  const hasOrg =
    Boolean(profile.organization.structureImageMediaId) ||
    profile.organization.departments.length > 0;

  return (
    <ProfileSubpageShell
      title="Struktur Organisasi"
      description="Susunan unit kerja dan tata kelola organisasi SMP Negeri 2 Juwangi."
      currentHref="/profil/struktur-organisasi"
    >
      {hasOrg || page ? (
        <div className="space-y-6">
          {profile.organization.structureImageMediaId && (
            <div className="overflow-hidden rounded-xl border border-border bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/media/${profile.organization.structureImageMediaId}`}
                alt="Bagan struktur organisasi SMP Negeri 2 Juwangi"
                className="w-full rounded-lg object-contain"
              />
            </div>
          )}
          {profile.organization.departments.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.organization.departments.map((dept, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border bg-white p-5"
                >
                  <h2 className="font-bold text-ink">{dept.name}</h2>
                  {dept.lead && (
                    <p className="mt-1 text-xs font-semibold text-brand-700">
                      Penanggung Jawab: {dept.lead}
                    </p>
                  )}
                  {dept.description && (
                    <p className="mt-2 text-sm text-ink-muted">{dept.description}</p>
                  )}
                </div>
              ))}
            </div>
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
          title="Struktur Organisasi Belum Dilengkapi"
          description="Bagan dan rincian struktur organisasi resmi SMP Negeri 2 Juwangi akan diterbitkan setelah mendapat pengesahan dari pihak sekolah."
        />
      )}
    </ProfileSubpageShell>
  );
}
