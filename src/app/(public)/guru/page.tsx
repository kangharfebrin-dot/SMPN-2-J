import React from "react";
import { UserRound } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { listPublishedTeachers } from "@/server/services/public-data-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Guru dan Tenaga Kependidikan",
    description:
      "Direktori pendidik dan tenaga kependidikan SMP Negeri 2 Juwangi yang disetujui untuk publikasi.",
    path: "/guru",
  });
}

const CATEGORY_LABELS: Record<string, string> = {
  pimpinan: "Pimpinan Sekolah",
  guru: "Pendidik / Guru",
  tenaga_kependidikan: "Tenaga Kependidikan",
};

export default async function GuruPage() {
  const staff = await listPublishedTeachers();

  const grouped = {
    pimpinan: staff.filter((s) => s.category === "pimpinan"),
    guru: staff.filter((s) => s.category === "guru"),
    tenaga_kependidikan: staff.filter((s) => s.category === "tenaga_kependidikan"),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Guru & Tenaga Kependidikan" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Guru dan Tenaga Kependidikan
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Direktori pendidik dan tenaga kependidikan SMP Negeri 2 Juwangi yang
          telah diverifikasi dan mendapat persetujuan publikasi resmi sekolah.
        </p>
      </div>

      {staff.length === 0 ? (
        <EmptyState
          title="Direktori Guru & Tenaga Kependidikan Belum Diterbitkan"
          description="Untuk menjaga ketepatan data dan persetujuan publikasi, daftar nama, jabatan, dan mata pelajaran pendidik hanya akan ditampilkan setelah diverifikasi dan disetujui melalui CMS sekolah."
        />
      ) : (
        <div className="space-y-10">
          {(["pimpinan", "guru", "tenaga_kependidikan"] as const).map((catKey) => {
            const list = grouped[catKey];
            if (list.length === 0) return null;
            return (
              <section key={catKey}>
                <h2 className="mb-4 text-xl font-bold text-ink">
                  {CATEGORY_LABELS[catKey]}
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((person) => {
                    const showPhoto =
                      person.photoMedia &&
                      person.photoMedia.visibility === "public" &&
                      person.photoMedia.consentVerified;
                    return (
                      <article
                        key={person.id}
                        className="flex items-start gap-4 rounded-xl border border-border bg-white p-5 shadow-2xs"
                      >
                        {showPhoto && person.photoMedia ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={`/api/media/${person.photoMedia.id}`}
                            alt={`Foto ${person.fullName}`}
                            loading="lazy"
                            className="h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                            <UserRound className="h-7 w-7" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-bold text-ink">{person.fullName}</h3>
                          <p className="text-sm font-medium text-brand-700">
                            {person.positionTitle}
                          </p>
                          {person.subject && (
                            <Badge tone="neutral" className="mt-2">
                              {person.subject}
                            </Badge>
                          )}
                          {person.bio && (
                            <p className="mt-2 text-xs text-ink-muted">{person.bio}</p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
