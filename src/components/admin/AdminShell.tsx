"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  FileDown,
  FileText,
  GraduationCap,
  HelpCircle,
  Images,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareHeart,
  Newspaper,
  Settings,
  Shield,
  Sparkles,
  Upload,
  UserCog,
  Users,
  History,
  X,
  ExternalLink,
} from "lucide-react";
import { clsx } from "clsx";
import { SchoolEmblem } from "@/components/ui/SchoolEmblem";
import type { PermissionKey } from "@/lib/auth/permissions";

export interface AdminUserView {
  id: string;
  name: string;
  email: string;
  roleKey: string;
  roleName: string;
  permissions: string[];
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

interface SidebarLink {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: PermissionKey;
}

const SIDEBAR_GROUPS: Array<{ title: string; items: SidebarLink[] }> = [
  {
    title: "Ringkasan",
    items: [
      { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
    ],
  },
  {
    title: "Konten & Publikasi",
    items: [
      { href: "/admin/halaman", label: "Halaman", icon: FileText, permission: "pages.read" },
      { href: "/admin/berita", label: "Berita", icon: Newspaper, permission: "news.read" },
      { href: "/admin/pengumuman", label: "Pengumuman", icon: Megaphone, permission: "announcements.read" },
      { href: "/admin/agenda", label: "Agenda", icon: Calendar, permission: "events.read" },
      { href: "/admin/galeri", label: "Galeri", icon: Images, permission: "gallery.read" },
      { href: "/admin/media", label: "Media Library", icon: Upload, permission: "media.read" },
      { href: "/admin/dokumen", label: "Dokumen", icon: FileDown, permission: "documents.read" },
    ],
  },
  {
    title: "Data Sekolah",
    items: [
      { href: "/admin/guru", label: "Guru & Staf", icon: Users, permission: "teachers.manage" },
      { href: "/admin/program", label: "Program Sekolah", icon: BookOpen, permission: "programs.manage" },
      { href: "/admin/ekstrakurikuler", label: "Ekstrakurikuler", icon: Sparkles, permission: "extracurriculars.manage" },
      { href: "/admin/prestasi", label: "Prestasi", icon: Award, permission: "achievements.manage" },
      { href: "/admin/ppdb", label: "PPDB", icon: GraduationCap, permission: "ppdb.manage" },
      { href: "/admin/faq", label: "FAQ", icon: HelpCircle, permission: "faq.manage" },
      { href: "/admin/aspirasi", label: "Aspirasi", icon: MessageSquareHeart, permission: "aspirations.read" },
    ],
  },
  {
    title: "Administrasi & Sistem",
    items: [
      { href: "/admin/pengguna", label: "Pengguna", icon: UserCog, permission: "users.read" },
      { href: "/admin/role", label: "Role & Izin", icon: Shield, permission: "roles.manage" },
      { href: "/admin/audit-log", label: "Audit Log", icon: History, permission: "audit.read" },
      { href: "/admin/pengaturan", label: "Pengaturan Web", icon: Settings, permission: "settings.manage" },
    ],
  },
];

export function AdminShell({
  user,
  notifications: initialNotifications,
  children,
}: {
  user: AdminUserView;
  notifications: AdminNotificationItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function markAllNotificationsRead() {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-brand-900 text-white">
      <div className="flex items-center justify-between border-b border-brand-800 px-4 py-4">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <SchoolEmblem schoolName="SMPN 2 Juwangi" className="h-9 w-9" />
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-bold text-white">
              CMS SMPN 2 Juwangi
            </p>
            <p className="truncate text-[11px] text-brand-200">{user.roleName}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-brand-200 hover:bg-brand-800 lg:hidden"
          aria-label="Tutup navigasi"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Menu CMS" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {SIDEBAR_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) =>
            user.permissions.includes(item.permission),
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-brand-200/80">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={clsx(
                          "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                          active
                            ? "bg-brand-700 text-white shadow-2xs"
                            : "text-brand-100 hover:bg-brand-800 hover:text-white",
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-brand-800 p-3 space-y-1">
        <Link
          href="/admin/profil-saya"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-brand-100 hover:bg-brand-800"
        >
          <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{user.name}</span>
        </Link>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-brand-100 hover:bg-brand-800"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Lihat Website Publik</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-red-200 hover:bg-red-900/40"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu CMS"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink hover:bg-brand-50 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="text-sm">
              <span className="font-semibold text-ink">{user.name}</span>
              <span className="ml-2 hidden rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800 sm:inline-block">
                {user.roleName}
              </span>
            </div>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-white text-ink hover:bg-brand-50"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-border bg-white p-3 shadow-lg">
                <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
                  <p className="text-sm font-bold text-ink">Notifikasi</p>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-brand-700 hover:underline"
                    >
                      Tandai semua dibaca
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-ink-muted">
                    Belum ada notifikasi.
                  </p>
                ) : (
                  <ul className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={clsx(
                          "rounded-lg border p-2.5 text-xs",
                          n.isRead
                            ? "border-border bg-white text-ink-muted"
                            : "border-brand-200 bg-brand-50 text-ink",
                        )}
                      >
                        <p className="font-semibold text-ink">{n.title}</p>
                        <p className="mt-0.5">{n.message}</p>
                        {n.linkUrl && (
                          <Link
                            href={n.linkUrl}
                            onClick={() => setNotifOpen(false)}
                            className="mt-1 inline-block font-semibold text-brand-700 hover:underline"
                          >
                            Buka →
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
