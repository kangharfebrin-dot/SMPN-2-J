import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  FileDown,
  HelpCircle,
  MapPin,
  MessageSquareHeart,
  Megaphone,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Users,
  ExternalLink,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  AnnouncementCard,
  EventItemCard,
  NewsCard,
} from "@/components/content/ContentCards";
import { getHomepageData } from "@/server/services/public-data-service";
import {
  formatSchoolFullAddress,
  getGoogleMapsCoordinateUrl,
  getPublishedEmail,
} from "@/lib/content/school-service";
import { buildPageMetadata, buildSchoolJsonLd } from "@/lib/seo/metadata";
import { recordPageView } from "@/lib/analytics/page-views";
import { formatDateId } from "@/lib/utils/date";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "SMP Negeri 2 Juwangi — Website Resmi Sekolah",
    description:
      "Pusat informasi resmi SMP Negeri 2 Juwangi (NPSN 20308482), Desa Kayen, Kecamatan Juwangi, Kabupaten Boyolali, Jawa Tengah.",
    path: "/",
  });
}

export default async function HomePage() {
  const [data, facilitiesPage] = await Promise.all([
    getHomepageData(),
    prisma.page.findFirst({
      where: { slug: "profil-fasilitas", status: "published", deletedAt: null },
      select: { summary: true, title: true },
    }),
  ]);

  await recordPageView({ path: "/" });

  const {
    profile,
    latestNews,
    activeAnnouncements,
    upcomingEvents,
    programs,
    extracurriculars,
    achievements,
    galleryAlbums,
    faqs,
  } = data;

  const fullAddress = formatSchoolFullAddress(profile);
  const publishedEmail = getPublishedEmail(profile);
  const mapUrl = getGoogleMapsCoordinateUrl(profile);
  const jsonLd = buildSchoolJsonLd(profile);

  const hasVerifiedStats =
    Boolean(profile.statistics.lastVerifiedAt) &&
    (profile.statistics.studentCount !== null ||
      profile.statistics.teacherCount !== null ||
      profile.statistics.staffCount !== null ||
      profile.statistics.classCount !== null);

  const hasPrincipalWelcome =
    Boolean(profile.leadership.principalName) &&
    Boolean(profile.leadership.principalWelcome);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 3. Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <Badge tone="info" withDot>
                Portal Informasi Resmi Sekolah
              </Badge>
              <Badge tone="accent">NPSN {profile.npsn}</Badge>
            </div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {profile.displayName}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Pusat informasi publik, dokumentasi kegiatan, pengumuman akademik, dan
              layanan informasi penerimaan peserta didik baru{" "}
              <strong className="font-semibold text-ink">
                {profile.officialName}
              </strong>
              , Kecamatan {profile.address.district}, Kabupaten{" "}
              {profile.address.regency}, {profile.address.province}.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <ButtonLink href="/profil" variant="primary" size="lg">
                <span>Kenali Profil Sekolah</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/ppdb" variant="outline" size="lg">
                <span>Informasi PPDB</span>
              </ButtonLink>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
              <Link
                href="/berita"
                className="rounded-xl border border-border bg-surface p-3 text-sm font-semibold text-ink transition-colors hover:border-brand-500 hover:bg-brand-50"
              >
                <Newspaper className="mb-1.5 h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>Berita</span>
              </Link>
              <Link
                href="/pengumuman"
                className="rounded-xl border border-border bg-surface p-3 text-sm font-semibold text-ink transition-colors hover:border-brand-500 hover:bg-brand-50"
              >
                <Megaphone className="mb-1.5 h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>Pengumuman</span>
              </Link>
              <Link
                href="/unduhan"
                className="rounded-xl border border-border bg-surface p-3 text-sm font-semibold text-ink transition-colors hover:border-brand-500 hover:bg-brand-50"
              >
                <FileDown className="mb-1.5 h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>Unduhan</span>
              </Link>
              <Link
                href="/aspirasi"
                className="rounded-xl border border-border bg-surface p-3 text-sm font-semibold text-ink transition-colors hover:border-brand-500 hover:bg-brand-50"
              >
                <MessageSquareHeart className="mb-1.5 h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>Aspirasi</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {profile.assets.heroPhotoMediaId ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-brand-50 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/media/${profile.assets.heroPhotoMediaId}`}
                  alt={`Lingkungan resmi ${profile.displayName}`}
                  className="aspect-4/3 w-full object-cover"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6 shadow-xs sm:p-8">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Identitas Terverifikasi Kemendikdasmen</span>
                </div>
                <dl className="mt-5 space-y-3.5 text-sm">
                  <div className="flex justify-between gap-4 border-b border-brand-200/80 pb-2.5">
                    <dt className="text-ink-muted">Nama Resmi</dt>
                    <dd className="text-right font-semibold text-ink">
                      {profile.officialName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-brand-200/80 pb-2.5">
                    <dt className="text-ink-muted">NPSN</dt>
                    <dd className="font-mono font-semibold text-brand-700">
                      {profile.npsn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-brand-200/80 pb-2.5">
                    <dt className="text-ink-muted">Status / Jenjang</dt>
                    <dd className="font-semibold text-ink">
                      {profile.status} • {profile.educationLevel}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-brand-200/80 pb-2.5">
                    <dt className="text-ink-muted">Tanggal Pendirian</dt>
                    <dd className="font-semibold text-ink">1 Juli 1997</dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-ink-muted">Alamat</dt>
                    <dd className="mt-1 font-medium text-ink">{fullAddress}</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Sambutan Kepala Sekolah (hanya tampil bila disetujui dan tersedia) */}
      {hasPrincipalWelcome && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 rounded-2xl border border-border bg-white p-6 shadow-2xs sm:p-8 md:grid-cols-12 md:items-center">
            {profile.leadership.principalPhotoMediaId && (
              <div className="md:col-span-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/media/${profile.leadership.principalPhotoMediaId}`}
                  alt={`Foto ${profile.leadership.principalName}, ${profile.leadership.principalTitle}`}
                  className="aspect-4/5 w-full rounded-xl object-cover"
                />
              </div>
            )}
            <div className={profile.leadership.principalPhotoMediaId ? "md:col-span-8" : "md:col-span-12"}>
              <Badge tone="accent">Sambutan Pimpinan</Badge>
              <h2 className="mt-3 text-2xl font-bold text-ink">
                {profile.leadership.principalName}
              </h2>
              <p className="text-sm font-medium text-brand-700">
                {profile.leadership.principalTitle} — {profile.displayName}
              </p>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-muted">
                {profile.leadership.principalWelcome}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 5. Profil Singkat Sekolah */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          eyebrow="Profil Singkat"
          title="Mengenal SMP Negeri 2 Juwangi"
          description="Informasi identitas satuan pendidikan yang bersumber dari data resmi sekolah dan referensi Kemendikdasmen."
          actionLabel="Buka halaman profil"
          actionHref="/profil"
        />
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-white p-6 shadow-2xs">
            <Compass className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-ink">Identitas & Sejarah</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              Berdiri sejak 1 Juli 1997 di Desa Kayen, Kecamatan Juwangi dengan NPSN{" "}
              {profile.npsn}.
            </p>
            <Link
              href="/profil/identitas"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              <span>Lihat identitas lengkap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-xl border border-border bg-white p-6 shadow-2xs">
            <BookOpen className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-ink">Akademik & Kurikulum</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              {profile.academic.curriculum
                ? `Menerapkan ${profile.academic.curriculum}.`
                : "Informasi kurikulum, program belajar, dan kalender akademik resmi sekolah."}
            </p>
            <Link
              href="/akademik"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              <span>Lihat informasi akademik</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-xl border border-border bg-white p-6 shadow-2xs">
            <Users className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-ink">Guru & Kesiswaan</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              Direktori pendidik, tenaga kependidikan, kegiatan OSIS, serta pengembangan bakat siswa.
            </p>
            <Link
              href="/guru"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              <span>Lihat direktori</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Statistik Sekolah (hanya tampil jika terverifikasi dengan tanggal pembaruan) */}
      {hasVerifiedStats && (
        <section className="border-y border-border bg-white py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Data Terverifikasi"
              title="Statistik Sekolah"
              description={`Pembaruan terverifikasi per ${profile.statistics.lastVerifiedAt}`}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {profile.statistics.studentCount !== null && (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="text-sm text-ink-muted">Peserta Didik</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-brand-700">
                    {profile.statistics.studentCount}
                  </p>
                </div>
              )}
              {profile.statistics.teacherCount !== null && (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="text-sm text-ink-muted">Pendidik / Guru</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-brand-700">
                    {profile.statistics.teacherCount}
                  </p>
                </div>
              )}
              {profile.statistics.staffCount !== null && (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="text-sm text-ink-muted">Tenaga Kependidikan</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-brand-700">
                    {profile.statistics.staffCount}
                  </p>
                </div>
              )}
              {profile.statistics.classCount !== null && (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="text-sm text-ink-muted">Rombongan Belajar</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-brand-700">
                    {profile.statistics.classCount}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 7. Program Sekolah */}
      {programs.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Program Pendidikan"
            title="Program Sekolah Terverifikasi"
            actionLabel="Semua program"
            actionHref="/program"
          />
          <div className="grid gap-5 md:grid-cols-2">
            {programs.map((prog) => (
              <div
                key={prog.id}
                className="rounded-xl border border-border bg-white p-6 shadow-2xs"
              >
                <Badge tone="info">{prog.category}</Badge>
                <h3 className="mt-3 text-lg font-bold text-ink">{prog.name}</h3>
                <p className="mt-2 text-sm text-ink-muted">{prog.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Berita Terbaru */}
      {latestNews.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Kabar Sekolah"
            title="Berita Terbaru"
            actionLabel="Lihat semua berita"
            actionHref="/berita"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestNews.slice(0, 3).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* 9 & 10. Pengumuman Penting & Agenda Sekolah */}
      {(activeAnnouncements.length > 0 || upcomingEvents.length > 0) && (
        <section className="border-y border-border bg-white py-12">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
            {activeAnnouncements.length > 0 && (
              <div>
                <SectionHeading
                  eyebrow="Papan Informasi"
                  title="Pengumuman Aktif"
                  actionLabel="Semua pengumuman"
                  actionHref="/pengumuman"
                />
                <div className="space-y-4">
                  {activeAnnouncements.map((item) => (
                    <AnnouncementCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
            {upcomingEvents.length > 0 && (
              <div>
                <SectionHeading
                  eyebrow="Jadwal"
                  title="Agenda Sekolah"
                  actionLabel="Lihat kalender"
                  actionHref="/agenda"
                />
                <div className="space-y-4">
                  {upcomingEvents.map((ev) => (
                    <EventItemCard key={ev.id} item={ev} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 11. Prestasi Siswa */}
      {achievements.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Pencapaian"
            title="Prestasi Siswa & Sekolah"
            actionLabel="Lihat daftar prestasi"
            actionHref="/prestasi"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-xl border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="accent">{ach.level.toUpperCase()}</Badge>
                  <span className="text-xs font-semibold text-ink-muted">
                    Tahun {ach.year}
                  </span>
                </div>
                <h3 className="mt-3 flex items-start gap-2 text-base font-bold text-ink">
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>{ach.title}</span>
                </h3>
                <p className="mt-1 text-sm font-medium text-brand-700">
                  {ach.awardResult}
                </p>
                <p className="mt-2 text-sm text-ink-muted">{ach.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 12. Ekstrakurikuler */}
      {extracurriculars.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Pengembangan Diri"
            title="Ekstrakurikuler"
            actionLabel="Semua ekstrakurikuler"
            actionHref="/kesiswaan/ekstrakurikuler"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {extracurriculars.map((ext) => (
              <div
                key={ext.id}
                className="rounded-xl border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex items-center gap-2 text-brand-700">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase">{ext.category}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-ink">{ext.name}</h3>
                <p className="mt-1.5 text-sm text-ink-muted">{ext.description}</p>
                {ext.schedule && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-muted">
                    <Calendar className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                    <span>{ext.schedule}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 13. Fasilitas (tampil bila telah disetujui/diterbitkan) */}
      {facilitiesPage && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-2xs sm:p-8">
            <SectionHeading
              eyebrow="Sarana & Prasarana"
              title={facilitiesPage.title}
              description={facilitiesPage.summary ?? undefined}
              actionLabel="Detail fasilitas"
              actionHref="/profil/fasilitas"
            />
          </div>
        </section>
      )}

      {/* 14. Galeri Kegiatan */}
      {galleryAlbums.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Dokumentasi"
            title="Galeri Kegiatan Sekolah"
            actionLabel="Buka galeri"
            actionHref="/galeri"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {galleryAlbums.map((album) => (
              <Link
                key={album.id}
                href={`/galeri/${album.slug}`}
                className="group overflow-hidden rounded-xl border border-border bg-white shadow-2xs transition-shadow hover:shadow-md"
              >
                <div className="aspect-4/3 bg-brand-50">
                  {album.coverMedia && album.coverMedia.visibility === "public" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/media/${album.coverMedia.id}`}
                      alt={album.coverMedia.altText}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-brand-700">
                    {album.category} • {album.year}
                  </p>
                  <h3 className="mt-1 font-bold text-ink group-hover:text-brand-700">
                    {album.title}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    {album._count.items} dokumentasi
                    {album.eventDate ? ` • ${formatDateId(album.eventDate, { shortMonth: true })}` : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 15. FAQ Singkat */}
      {faqs.length > 0 && (
        <section className="border-t border-border bg-white py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Tanya Jawab"
              title="Pertanyaan yang Sering Diajukan"
              actionLabel="Lihat semua FAQ"
              actionHref="/faq"
            />
            <div className="grid gap-4 md:grid-cols-2">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-xl border border-border bg-surface p-5"
                >
                  <h3 className="flex items-start gap-2 text-base font-bold text-ink">
                    <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                    <span>{faq.question}</span>
                  </h3>
                  <div
                    className="prose-school mt-2 text-sm text-ink-muted"
                    dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 16 & 17. Kontak Sekolah & Peta Lokasi */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 rounded-2xl border border-border bg-white p-6 shadow-2xs sm:p-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <Badge tone="info">Kontak & Lokasi Resmi</Badge>
            <h2 className="text-2xl font-bold text-ink">
              Hubungi & Kunjungi {profile.displayName}
            </h2>
            <p className="text-sm text-ink-muted">
              Informasi alamat mengacu pada referensi resmi satuan pendidikan
              Kemendikdasmen (NPSN {profile.npsn}).
            </p>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-ink">Alamat Sekolah</dt>
                <dd className="mt-0.5 text-ink-muted">{fullAddress}</dd>
              </div>
              {publishedEmail && (
                <div>
                  <dt className="font-semibold text-ink">Email Resmi</dt>
                  <dd className="mt-0.5 text-ink-muted">{publishedEmail}</dd>
                </div>
              )}
              {profile.contact.phone && (
                <div>
                  <dt className="font-semibold text-ink">Telepon</dt>
                  <dd className="mt-0.5 text-ink-muted">{profile.contact.phone}</dd>
                </div>
              )}
              {profile.contact.serviceHours && (
                <div>
                  <dt className="font-semibold text-ink">Jam Layanan</dt>
                  <dd className="mt-0.5 text-ink-muted">
                    {profile.contact.serviceHours}
                  </dd>
                </div>
              )}
            </dl>
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/kontak" variant="primary" size="sm">
                Detail Kontak & Lokasi
              </ButtonLink>
              <ButtonLink href="/aspirasi" variant="outline" size="sm">
                Kirim Aspirasi / Pertanyaan
              </ButtonLink>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-brand-200 bg-brand-50 p-6 lg:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-brand-700">
                <MapPin className="h-5 w-5" aria-hidden="true" />
                <span className="font-heading text-base font-bold">
                  Koordinat Geografis Sekolah
                </span>
              </div>
              <p className="mt-2 font-mono text-sm text-ink">
                Latitude: {profile.location.latitude} | Longitude:{" "}
                {profile.location.longitude}
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Desa {profile.address.village}, Kecamatan {profile.address.district},
                Kabupaten {profile.address.regency}, Provinsi{" "}
                {profile.address.province}.
              </p>
            </div>
            <div className="mt-6">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
              >
                <span>Buka Peta Lokasi di OpenStreetMap</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
