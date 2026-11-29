import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProfileSubpageShell } from "@/components/content/ProfileSubpageShell";
import { getSchoolProfile, formatSchoolFullAddress } from "@/lib/content/school-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Profil Sekolah",
    description:
      "Ringkasan profil, identitas resmi, sejarah, visi-misi, kepemimpinan, dan fasilitas SMP Negeri 2 Juwangi.",
    path: "/profil",
  });
}

export default async function ProfilOverviewPage() {
  const profile = await getSchoolProfile();

  const cards = [
    {
      href: "/profil/identitas",
      title: "Identitas Sekolah",
      desc: `Data resmi NPSN ${profile.npsn}, status ${profile.status}, dan alamat terverifikasi.`,
    },
    {
      href: "/profil/sejarah",
      title: "Sejarah Sekolah",
      desc: "Berdiri sejak 1 Juli 1997 dan perjalanan satuan pendidikan.",
    },
    {
      href: "/profil/visi-misi",
      title: "Visi, Misi & Tujuan",
      desc: "Arah pendidikan dan tujuan resmi yang disahkan oleh pihak sekolah.",
    },
    {
      href: "/profil/kepala-sekolah",
      title: "Kepala Sekolah",
      desc: "Profil dan sambutan resmi Kepala SMP Negeri 2 Juwangi.",
    },
    {
      href: "/profil/struktur-organisasi",
      title: "Struktur Organisasi",
      desc: "Pembagian tugas dan tata kelola unit kerja sekolah.",
    },
    {
      href: "/profil/fasilitas",
      title: "Sarana & Prasarana",
      desc: "Informasi fasilitas pembelajaran dan pendukung yang tersedia.",
    },
  ];

  return (
    <ProfileSubpageShell
      title={`Profil ${profile.displayName}`}
      description={`Informasi resmi mengenai identitas, sejarah, visi dan misi, kepemimpinan, serta sarana prasarana ${profile.displayName}.`}
      currentHref="/profil"
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-6">
          <h2 className="text-lg font-bold text-ink">Ringkasan Identitas</h2>
          <p className="mt-2 text-sm text-ink-muted">
            <strong>{profile.officialName}</strong> (NPSN{" "}
            <span className="font-mono font-semibold text-brand-700">
              {profile.npsn}
            </span>
            ) beralamat di {formatSchoolFullAddress(profile)}.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-xl border border-border bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
            >
              <h3 className="text-base font-bold text-ink group-hover:text-brand-700">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">{card.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                <span>Buka halaman</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </ProfileSubpageShell>
  );
}
