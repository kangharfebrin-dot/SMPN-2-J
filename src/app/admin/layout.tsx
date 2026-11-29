import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: {
    default: "Panel Admin CMS | SMP Negeri 2 Juwangi",
    template: "%s | Admin CMS SMPN 2 Juwangi",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
