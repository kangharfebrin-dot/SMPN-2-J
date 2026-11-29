import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { getEnv } from "@/lib/env";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#176B62",
};

export function generateMetadata(): Metadata {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "SMP Negeri 2 Juwangi — Website Resmi Sekolah",
      template: "%s | SMP Negeri 2 Juwangi",
    },
    description:
      "Pusat informasi resmi SMP Negeri 2 Juwangi (NPSN 20308482), Jl. Kayen Baru No. 1, Desa Kayen, Kecamatan Juwangi, Kabupaten Boyolali, Jawa Tengah.",
    applicationName: "Website Resmi SMP Negeri 2 Juwangi",
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: "SMP Negeri 2 Juwangi",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen bg-surface text-ink antialiased">
        <a href="#main-content" className="skip-link">
          Langsung ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
