# Panduan Frontend — Website Resmi & CMS SMP Negeri 2 Juwangi

## 1. Peran Frontend

Frontend dibangun di atas **Next.js 16 (App Router)**, **React 19**, **TypeScript (`strict: true`)**, dan **Tailwind CSS 4** dengan fokus pada presentation layer, aksesibilitas, dan pengalaman mobile-first.

## 2. Pemisahan Tanggung Jawab

- **Server Components (Default):** Seluruh rute di `src/app/(public)/**` dan `src/app/admin/(protected)/**` merupakan Server Component yang memanggil fungsi di `src/server/services/` secara langsung tanpa HTTP fetch ke `localhost`.
- **Client Components (`"use client"`):** Hanya digunakan untuk interaksi browser, state UI, form, modal, lightbox, dan pemanggilan API CMS melalui `apiRequest` (`src/lib/http/client.ts`).
- **Batasan Ketat:** Client Component **dilarang** mengimpor `@/lib/db/prisma`, `@/server/**`, `@/lib/auth/session`, atau secret environment.

## 3. Struktur Komponen

- `src/components/ui/` — Komponen atomik reusable (`Button`, `Badge`, `Breadcrumbs`, `EmptyState`, `Pagination`, `SchoolEmblem`, `SectionHeading`).
- `src/components/layout/` — Kerangka publik (`SiteHeader`, `SiteFooter`).
- `src/components/content/` — Komponen domain publik (`AgendaCalendar`, `ContentCards`, `FaqAccordion`, `GalleryLightbox`, `ProfileSubpageShell`).
- `src/components/forms/` — Formulir interaktif publik (`AspirationForm`).
- `src/components/admin/` — Panel admin modular:
  - `AdminShell.tsx`, `AdminUi.tsx`
  - `BeritaManager.tsx`, `PagesManager.tsx`, `AnnouncementsManager.tsx`, `EventsManager.tsx`, `MediaManager.tsx`
  - `entities/`: `GuruManager.tsx`, `ProgramsManager.tsx`, `ExtracurricularsManager.tsx`, `AchievementsManager.tsx`, `GalleryManager.tsx`, `DocumentsManager.tsx`, `FaqManager.tsx`, `hooks.ts`
  - `system/`: `PpdbManager.tsx`, `AspirationsManager.tsx`, `UsersManager.tsx`, `RolesManager.tsx`, `AuditLogsManager.tsx`, `SettingsManager.tsx`, `MyProfileManager.tsx`
  - `SchoolEntitiesManagers.tsx` & `SystemManagers.tsx` berfungsi sebagai barrel re-export kompatibel.

## 4. Konsumsi API Terstandar

Client Component menggunakan `apiRequest<T>(url, init)` dari `src/lib/http/client.ts` yang mengembalikan tipe diskriminatif `ApiResult<T>`:

- Sukses: `{ ok: true, data: T }`
- Gagal: `{ ok: false, error: string, fieldErrors?: Record<string, string[]> }`
