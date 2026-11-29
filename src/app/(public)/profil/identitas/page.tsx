import React from "react";
import { ExternalLink } from "lucide-react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { getSchoolProfile } from "@/lib/content/school-service";
import { getPublishedPageBySlug } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Identitas Sekolah",
    description:
      "Identitas resmi SMP Negeri 2 Juwangi (NPSN 20308482), alamat, tanggal pendirian, dan sumber verifikasi Kemendikdasmen.",
    path: "/profil/identitas",
  });
}

export default async function ProfilIdentitasPage() {
  const [profile, cmsPage] = await Promise.all([
    getSchoolProfile(),
    getPublishedPageBySlug("profil-identitas"),
  ]);

  const rows = [
    ["Nama Resmi", profile.officialName],
    ["NPSN", profile.npsn],
    ["Status Satuan Pendidikan", profile.status],
    ["Jenjang", profile.educationLevel],
    ["Tanggal Pendirian", "1 Juli 1997"],
    ["Alamat Jalan", profile.address.street],
    ["Desa / Kelurahan", profile.address.village],
    ["Kecamatan", profile.address.district],
    ["Kabupaten", profile.address.regency],
    ["Provinsi", profile.address.province],
    [
      "Koordinat Geografis",
      `${profile.location.latitude}, ${profile.location.longitude}`,
    ],
  ];

  return (
    <ProfileSubpageShell
      title="Identitas Sekolah"
      description={`Data pokok satuan pendidikan ${profile.displayName}.`}
      currentHref="/profil/identitas"
    >
      <div className="space-y-6">
        <div className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-border">
              {rows.map(([label, value]) => (
                <tr key={label} className="hover:bg-brand-50/30">
                  <th className="w-1/3 bg-surface px-4 py-3 font-semibold text-ink sm:px-5">
                    {label}
                  </th>
                  <td className="px-4 py-3 text-ink sm:px-5">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {cmsPage && (
          <div
            className="prose-school rounded-xl border border-border bg-white p-6"
            dangerouslySetInnerHTML={{ __html: cmsPage.bodyHtml }}
          />
        )}

        <div className="rounded-xl border border-brand-200 bg-brand-50 p-5 text-sm">
          <h2 className="font-heading font-bold text-ink">Sumber Verifikasi</h2>
          <ul className="mt-2 space-y-1.5">
            {profile.referenceSources.map((src) => (
              <li key={src.url}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline"
                >
                  <span>
                    {src.label} (Diperiksa {src.verifiedAt})
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ProfileSubpageShell>
  );
}
