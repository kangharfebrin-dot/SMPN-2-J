import React from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const PROFILE_LINKS = [
  { href: "/profil", label: "Ringkasan Profil" },
  { href: "/profil/identitas", label: "Identitas Sekolah" },
  { href: "/profil/sejarah", label: "Sejarah" },
  { href: "/profil/visi-misi", label: "Visi, Misi & Tujuan" },
  { href: "/profil/kepala-sekolah", label: "Kepala Sekolah" },
  { href: "/profil/struktur-organisasi", label: "Struktur Organisasi" },
  { href: "/profil/fasilitas", label: "Fasilitas" },
];

export function ProfileSubpageShell({
  title,
  description,
  currentHref,
  children,
}: {
  title: string;
  description?: string;
  currentHref: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Profil Sekolah", href: "/profil" },
          ...(currentHref === "/profil" ? [] : [{ label: title }]),
        ]}
      />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-3xl text-base text-ink-muted">{description}</p>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside aria-label="Menu subhalaman profil" className="lg:col-span-3">
          <nav className="rounded-xl border border-border bg-white p-2 shadow-2xs">
            <ul className="space-y-1">
              {PROFILE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={clsx(
                      "block rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      currentHref === link.href
                        ? "bg-brand-700 text-white"
                        : "text-ink hover:bg-brand-50 hover:text-brand-700",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
