import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Calendar, Sparkles, Users } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo/metadata";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Kesiswaan",
    description:
      "Informasi OSIS, ekstrakurikuler, prestasi siswa, dan kegiatan kesiswaan SMP Negeri 2 Juwangi.",
    path: "/kesiswaan",
  });
}

export default function KesiswaanPage() {
  const sections = [
    {
      href: "/kesiswaan/osis",
      title: "OSIS SMP Negeri 2 Juwangi",
      desc: "Organisasi Siswa Intra Sekolah dan program kerja yang telah diverifikasi.",
      icon: Users,
    },
    {
      href: "/kesiswaan/ekstrakurikuler",
      title: "Ekstrakurikuler",
      desc: "Kegiatan pengembangan minat, bakat, dan karakter peserta didik.",
      icon: Sparkles,
    },
    {
      href: "/kesiswaan/prestasi",
      title: "Prestasi Siswa",
      desc: "Catatan pencapaian akademik dan non-akademik yang terverifikasi.",
      icon: Award,
    },
    {
      href: "/kesiswaan/kegiatan",
      title: "Kegiatan Siswa",
      desc: "Agenda kegiatan kesiswaan, peringatan hari besar, dan lomba sekolah.",
      icon: Calendar,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Kesiswaan" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">Kesiswaan</h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Pusat informasi pembinaan peserta didik, OSIS, ekstrakurikuler,
          prestasi, dan kegiatan siswa di SMP Negeri 2 Juwangi.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Link
              key={sec.href}
              href={sec.href}
              className="group rounded-xl border border-border bg-white p-6 shadow-2xs transition-shadow hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-ink group-hover:text-brand-700">
                {sec.title}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">{sec.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                <span>Lihat selengkapnya</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
