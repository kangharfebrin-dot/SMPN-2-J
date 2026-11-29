"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Search, X, MapPin } from "lucide-react";
import { clsx } from "clsx";
import { SchoolEmblem } from "@/components/ui/SchoolEmblem";
import type { SchoolProfileConfig } from "@/lib/content/canonical-school";

interface NavItem {
  label: string;
  href: string;
  children?: Array<{ label: string; href: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  {
    label: "Profil",
    href: "/profil",
    children: [
      { label: "Ringkasan Profil", href: "/profil" },
      { label: "Identitas Sekolah", href: "/profil/identitas" },
      { label: "Sejarah Sekolah", href: "/profil/sejarah" },
      { label: "Visi, Misi & Tujuan", href: "/profil/visi-misi" },
      { label: "Kepala Sekolah", href: "/profil/kepala-sekolah" },
      { label: "Struktur Organisasi", href: "/profil/struktur-organisasi" },
      { label: "Sarana & Prasarana", href: "/profil/fasilitas" },
    ],
  },
  { label: "Guru", href: "/guru" },
  {
    label: "Program",
    href: "/program",
    children: [
      { label: "Program Sekolah", href: "/program" },
      { label: "Akademik & Kurikulum", href: "/akademik" },
      { label: "Kesiswaan", href: "/kesiswaan" },
      { label: "Ekstrakurikuler", href: "/kesiswaan/ekstrakurikuler" },
      { label: "Prestasi Siswa", href: "/prestasi" },
    ],
  },
  {
    label: "Berita",
    href: "/berita",
    children: [
      { label: "Berita Sekolah", href: "/berita" },
      { label: "Pengumuman", href: "/pengumuman" },
      { label: "Agenda Kegiatan", href: "/agenda" },
    ],
  },
  { label: "Galeri", href: "/galeri" },
  { label: "PPDB", href: "/ppdb" },
  {
    label: "Kontak",
    href: "/kontak",
    children: [
      { label: "Informasi Kontak & Lokasi", href: "/kontak" },
      { label: "Pusat Unduhan", href: "/unduhan" },
      { label: "Pertanyaan Umum (FAQ)", href: "/faq" },
      { label: "Kirim Aspirasi", href: "/aspirasi" },
    ],
  },
];

export function SiteHeader({ profile }: { profile: SchoolProfileConfig }) {
  const pathname = usePathname();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [dropdownState, setDropdownState] = useState<{
    path: string;
    label: string;
  } | null>(null);

  const mobileOpen = mobileOpenPath === pathname;
  const openDropdown =
    dropdownState?.path === pathname ? dropdownState.label : null;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDropdownState(null);
        setMobileOpenPath(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white shadow-2xs">
      {/* Information Bar */}
      <div className="bg-brand-800 text-xs text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-accent">
              NPSN {profile.npsn}
            </span>
            <span className="inline-flex items-center gap-1 text-white/90">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {profile.address.street}, {profile.address.village},{" "}
                {profile.address.district}, {profile.address.regency}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 text-white/95">
            {profile.seo.announcementBannerText && (
              <span className="hidden rounded bg-brand-700 px-2 py-0.5 font-medium md:inline-block">
                {profile.seo.announcementBannerText}
              </span>
            )}
            <Link href="/unduhan" className="hover:text-accent hover:underline">
              Unduhan
            </Link>
            <span aria-hidden="true" className="text-white/40">|</span>
            <Link href="/aspirasi" className="hover:text-accent hover:underline">
              Aspirasi
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 rounded-lg py-0.5 focus-visible:outline-2"
        >
          <SchoolEmblem
            logoMediaId={profile.assets.officialLogoMediaId}
            schoolName={profile.displayName}
            className="h-10 w-10"
          />
          <div className="min-w-0">
            <p className="truncate font-heading text-base font-bold text-ink sm:text-lg">
              {profile.displayName}
            </p>
            <p className="truncate text-xs text-ink-muted">
              Kabupaten {profile.address.regency}, {profile.address.province}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            if (!item.children) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-brand-100 text-brand-800"
                      : "text-ink hover:bg-brand-50 hover:text-brand-700",
                  )}
                >
                  {item.label}
                </Link>
              );
            }

            const isOpen = openDropdown === item.label;
            return (
              <div
                key={item.href}
                className="relative"
                onMouseLeave={() => setDropdownState(null)}
              >
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    className={clsx(
                      "rounded-l-lg py-2 pl-3 pr-1.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-brand-100 text-brand-800"
                        : "text-ink hover:bg-brand-50 hover:text-brand-700",
                    )}
                  >
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`Submenu ${item.label}`}
                    onClick={() =>
                      setDropdownState(
                        isOpen ? null : { path: pathname, label: item.label },
                      )
                    }
                    className={clsx(
                      "rounded-r-lg py-2 pl-1 pr-2 text-sm transition-colors",
                      active
                        ? "bg-brand-100 text-brand-800"
                        : "text-ink-muted hover:bg-brand-50 hover:text-brand-700",
                    )}
                  >
                    <ChevronDown
                      className={clsx(
                        "h-4 w-4 transition-transform",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {isOpen && (
                  <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-xl border border-border bg-white p-1.5 shadow-lg">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className={clsx(
                          "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                          pathname === sub.href
                            ? "bg-brand-100 text-brand-800"
                            : "text-ink hover:bg-brand-50 hover:text-brand-700",
                        )}
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <Link
            href="/cari"
            aria-label="Cari informasi sekolah"
            className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink hover:bg-brand-50 hover:text-brand-700"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
        </nav>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/cari"
            aria-label="Cari informasi"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-ink hover:bg-brand-50"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu navigasi"}
            onClick={() => setMobileOpenPath(mobileOpen ? null : pathname)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-white text-ink hover:bg-brand-50"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navigasi seluler"
          className="border-t border-border bg-white px-4 py-4 lg:hidden"
        >
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={clsx(
                    "block rounded-lg px-3 py-2.5 text-base font-semibold",
                    isActive(item.href)
                      ? "bg-brand-100 text-brand-800"
                      : "text-ink hover:bg-brand-50",
                  )}
                >
                  {item.label}
                </Link>
                {item.children && (
                  <ul className="mt-1 space-y-1 border-l-2 border-brand-200 pl-3 ml-3">
                    {item.children.map((sub) => (
                      <li key={sub.href}>
                        <Link
                          href={sub.href}
                          className={clsx(
                            "block rounded-md px-2.5 py-2 text-sm",
                            pathname === sub.href
                              ? "font-semibold text-brand-700 bg-brand-50"
                              : "text-ink-muted hover:text-brand-700",
                          )}
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
