import React from "react";
import Link from "next/link";
import { MapPin, Mail, Phone, ExternalLink, ShieldCheck } from "lucide-react";
import { SchoolEmblem } from "@/components/ui/SchoolEmblem";
import type { SchoolProfileConfig } from "@/lib/content/canonical-school";
import {
  formatSchoolFullAddress,
  getGoogleMapsCoordinateUrl,
  getPublishedEmail,
} from "@/lib/content/school-service";

export function SiteFooter({ profile }: { profile: SchoolProfileConfig }) {
  const fullAddress = formatSchoolFullAddress(profile);
  const publishedEmail = getPublishedEmail(profile);
  const mapUrl = getGoogleMapsCoordinateUrl(profile);

  return (
    <footer className="mt-16 border-t border-brand-800 bg-brand-900 text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identitas Sekolah */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <SchoolEmblem
                logoMediaId={profile.assets.officialLogoMediaId}
                schoolName={profile.displayName}
                className="h-11 w-11"
              />
              <div>
                <h2 className="font-heading text-lg font-bold text-white">
                  {profile.displayName}
                </h2>
                <p className="text-xs text-brand-200">
                  NPSN {profile.npsn} • Status {profile.status} ({profile.educationLevel})
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-brand-100">
              Pusat informasi publik resmi {profile.displayName}, Kabupaten{" "}
              {profile.address.regency}, Provinsi {profile.address.province}.
            </p>
            <ul className="space-y-2 text-sm text-brand-100">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{fullAddress}</span>
              </li>
              {publishedEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <a href={`mailto:${publishedEmail}`} className="hover:underline">
                    {publishedEmail}
                  </a>
                </li>
              )}
              {profile.contact.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{profile.contact.phone}</span>
                </li>
              )}
              <li>
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Lihat Koordinat Lokasi ({profile.location.latitude}, {profile.location.longitude})</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Tautan Utama */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-accent">
              Informasi Sekolah
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-100">
              <li>
                <Link href="/profil/identitas" className="hover:text-white hover:underline">
                  Identitas Sekolah
                </Link>
              </li>
              <li>
                <Link href="/guru" className="hover:text-white hover:underline">
                  Guru & Tenaga Kependidikan
                </Link>
              </li>
              <li>
                <Link href="/program" className="hover:text-white hover:underline">
                  Program Sekolah
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-white hover:underline">
                  Berita & Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/pengumuman" className="hover:text-white hover:underline">
                  Pengumuman
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="hover:text-white hover:underline">
                  Agenda Sekolah
                </Link>
              </li>
            </ul>
          </div>

          {/* Layanan & Kebijakan */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-accent">
              Layanan & Kebijakan
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-100">
              <li>
                <Link href="/ppdb" className="hover:text-white hover:underline">
                  Informasi PPDB
                </Link>
              </li>
              <li>
                <Link href="/unduhan" className="hover:text-white hover:underline">
                  Pusat Unduhan
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white hover:underline">
                  Pertanyaan Umum (FAQ)
                </Link>
              </li>
              <li>
                <Link href="/aspirasi" className="hover:text-white hover:underline">
                  Formulir Aspirasi
                </Link>
              </li>
              <li>
                <Link href="/kebijakan-privasi" className="hover:text-white hover:underline">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/ketentuan-penggunaan" className="hover:text-white hover:underline">
                  Ketentuan Penggunaan
                </Link>
              </li>
              <li>
                <Link href="/aksesibilitas" className="hover:text-white hover:underline">
                  Aksesibilitas
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-brand-800 pt-6 text-xs text-brand-200 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.displayName} (NPSN {profile.npsn}).
            Seluruh informasi resmi mengacu pada verifikasi pihak sekolah.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-brand-200 hover:text-white hover:underline"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Portal Pengelola CMS</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
