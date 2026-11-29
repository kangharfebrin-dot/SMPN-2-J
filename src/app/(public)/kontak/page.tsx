import React from "react";
import { Clock, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import {
  formatSchoolFullAddress,
  getGoogleMapsCoordinateUrl,
  getPublishedEmail,
  getSchoolProfile,
} from "@/lib/content/school-service";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Kontak & Lokasi",
    description:
      "Alamat resmi, koordinat lokasi, dan saluran komunikasi terverifikasi SMP Negeri 2 Juwangi.",
    path: "/kontak",
  });
}

export default async function KontakPage() {
  const profile = await getSchoolProfile();
  const fullAddress = formatSchoolFullAddress(profile);
  const publishedEmail = getPublishedEmail(profile);
  const mapUrl = getGoogleMapsCoordinateUrl(profile);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Kontak" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">
          Kontak dan Lokasi Sekolah
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-muted">
          Informasi alamat dan saluran komunikasi resmi {profile.displayName}.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-2xs">
            <h2 className="text-xl font-bold text-ink">{profile.officialName}</h2>
            <p className="mt-1 text-sm font-medium text-brand-700">
              NPSN: {profile.npsn} • Status: {profile.status}
            </p>

            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-ink">Alamat Terverifikasi</dt>
                  <dd className="mt-0.5 text-ink-muted">{fullAddress}</dd>
                </div>
              </div>

              {publishedEmail && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Email Resmi</dt>
                    <dd className="mt-0.5 text-ink-muted">
                      <a href={`mailto:${publishedEmail}`} className="text-brand-700 hover:underline">
                        {publishedEmail}
                      </a>
                    </dd>
                  </div>
                </div>
              )}

              {profile.contact.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Telepon Sekolah</dt>
                    <dd className="mt-0.5 text-ink-muted">{profile.contact.phone}</dd>
                  </div>
                </div>
              )}

              {profile.contact.serviceHours && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Jam Layanan</dt>
                    <dd className="mt-0.5 text-ink-muted">
                      {profile.contact.serviceHours}
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            {(!publishedEmail || !profile.contact.phone) && (
              <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50 p-4 text-xs text-ink-muted">
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  <span>Keterangan Verifikasi Kontak</span>
                </p>
                <p className="mt-1">
                  Saluran telepon, WhatsApp, email publik, atau jam layanan hanya
                  ditampilkan setelah dikonfirmasi aktif dan disetujui oleh pihak
                  sekolah melalui CMS.
                </p>
              </div>
            )}

            <div className="mt-6">
              <ButtonLink href="/aspirasi" variant="primary" size="md">
                Kirim Pesan melalui Formulir Aspirasi
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-white p-6 shadow-2xs">
            <div>
              <h2 className="text-xl font-bold text-ink">Peta & Petunjuk Lokasi</h2>
              <p className="mt-2 text-sm text-ink-muted">
                Koordinat geografis berdasarkan referensi Kemendikdasmen:
              </p>
              <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-5">
                <p className="font-mono text-sm font-semibold text-brand-800">
                  {profile.location.latitude}, {profile.location.longitude}
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  Lokasi berada di wilayah Desa {profile.address.village}, Kecamatan{" "}
                  {profile.address.district}, Kabupaten {profile.address.regency},
                  Provinsi {profile.address.province}.
                </p>
              </div>
            </div>
            <div className="mt-6">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
              >
                <span>Buka Peta Interaktif di OpenStreetMap</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
