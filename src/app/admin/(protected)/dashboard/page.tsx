import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Images,
  Megaphone,
  MessageSquareHeart,
  Newspaper,
  Calendar,
} from "lucide-react";
import { requireAdminPageSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { getSchoolProfile } from "@/lib/content/school-service";
import { evaluateSchoolDataReadiness } from "@/lib/content/canonical-school";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { Badge } from "@/components/ui/Badge";
import { formatDateId } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await requireAdminPageSession("dashboard.view");
  const { error } = await searchParams;
  const now = new Date();

  const [
    profile,
    newsTotal,
    newsDraft,
    newsPending,
    announcementsTotal,
    expiredAnnouncements,
    eventsTotal,
    albumsTotal,
    newAspirations,
    totalPageViewsAgg,
    recentAudit,
  ] = await Promise.all([
    getSchoolProfile(),
    prisma.news.count({ where: { deletedAt: null } }),
    prisma.news.count({ where: { deletedAt: null, status: "draft" } }),
    prisma.news.count({
      where: { deletedAt: null, status: { in: ["submitted", "in_review"] } },
    }),
    prisma.announcement.count({ where: { deletedAt: null } }),
    prisma.announcement.count({
      where: {
        deletedAt: null,
        status: "published",
        expiresAt: { lt: now },
      },
    }),
    prisma.event.count(),
    prisma.galleryAlbum.count(),
    prisma.aspiration.count({ where: { status: "new" } }),
    prisma.pageViewMetric.aggregate({ _sum: { views: true } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const readiness = evaluateSchoolDataReadiness(profile);
  const completedReadiness = readiness.filter((r) => r.completed).length;

  const cards = [
    { label: "Total Berita", value: newsTotal, icon: Newspaper, href: "/admin/berita" },
    { label: "Total Pengumuman", value: announcementsTotal, icon: Megaphone, href: "/admin/pengumuman" },
    { label: "Total Agenda", value: eventsTotal, icon: Calendar, href: "/admin/agenda" },
    { label: "Album Galeri", value: albumsTotal, icon: Images, href: "/admin/galeri" },
    { label: "Berita Draft", value: newsDraft, icon: FileText, href: "/admin/berita" },
    { label: "Menunggu Review", value: newsPending, icon: Clock, href: "/admin/berita" },
    { label: "Pengumuman Kedaluwarsa", value: expiredAnnouncements, icon: AlertTriangle, href: "/admin/pengumuman" },
    { label: "Aspirasi Baru", value: newAspirations, icon: MessageSquareHeart, href: "/admin/aspirasi" },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Dashboard Pengelola"
        description={`Selamat datang, ${session.user.name} (${session.user.roleName}). Seluruh metrik bersumber langsung dari database aplikasi.`}
      />

      {error === "forbidden" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          Anda tidak memiliki izin untuk mengakses halaman administrasi yang diminta.
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="rounded-xl border border-border bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  {c.label}
                </p>
                <Icon className="h-4 w-4 text-brand-700" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-3xl font-bold text-ink">
                {c.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Analytics + Data Readiness */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-white p-6 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">
                Kelengkapan Data Resmi Sekolah
              </h2>
              <p className="text-xs text-ink-muted">
                {completedReadiness} dari {readiness.length} item wajib telah dilengkapi (mengacu docs/CONTENT.md).
              </p>
            </div>
            <Link
              href="/admin/pengaturan"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              Kelola Pengaturan →
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {readiness.map((item) => (
              <li key={item.key} className="flex items-start gap-3 py-3 text-sm">
                {item.completed ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                )}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{item.label}</span>
                    <Badge tone={item.completed ? "success" : "warning"}>
                      {item.completed ? "Lengkap" : "Belum Dilengkapi"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-ink">
                Kunjungan Publik (Tanpa Pelacakan Pribadi)
              </h2>
              <Eye className="h-5 w-5 text-brand-700" aria-hidden="true" />
            </div>
            <p className="mt-3 font-heading text-3xl font-bold text-brand-700">
              {totalPageViewsAgg._sum.views ?? 0}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Akumulasi tampilan halaman agregat harian tanpa menyimpan IP atau
              data pribadi pengunjung.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-white p-6 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-ink">
                Aktivitas Terbaru
              </h2>
              {session.user.permissions.includes("audit.read") && (
                <Link
                  href="/admin/audit-log"
                  className="text-xs font-semibold text-brand-700 hover:underline"
                >
                  Lihat semua
                </Link>
              )}
            </div>
            {recentAudit.length === 0 ? (
              <p className="text-sm text-ink-muted">Belum ada catatan aktivitas.</p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {recentAudit.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-lg border border-border bg-surface p-2.5"
                  >
                    <p className="font-semibold text-ink">{log.summary}</p>
                    <p className="mt-0.5 text-ink-muted">
                      {log.actorEmail || "Sistem"} •{" "}
                      {formatDateId(log.createdAt, { withTime: true, shortMonth: true })}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
