# Audit Keamanan (`SECURITY-AUDIT.md`)

- **Tanggal Audit:** 29 November 2026

## 1. Kontrol Keamanan yang Diterapkan & Diverifikasi

1. **Autentikasi & Sesi:**
   - Password hashing menggunakan `node:crypto` `scrypt` dengan salt acak 16-byte dan perbandingan `timingSafeEqual`.
   - Token sesi disimpan dalam bentuk hash `SHA-256` di tabel `Session` dan dikirim via cookie `HttpOnly`, `SameSite=Lax`, `Secure` otomatis pada HTTPS.
   - Proteksi brute force melalui rate limiting berbasis database (`RateLimitEntry`) dan penguncian akun 15 menit setelah 5 kali kegagalan login beruntun.
2. **Otorisasi & Proteksi CSRF:**
   - Seluruh endpoint `/api/admin/*` dan halaman `/admin/(protected)/*` memeriksa sesi dan permission granular di server (`requireAdminPageSession`, `guardAdminRead`, `guardAdminMutation`).
   - Seluruh mutasi (termasuk `PATCH /api/admin/news/[id]`, `announcements/[id]`, `events/[id]` yang sebelumnya hanya memakai `guardAdminRead`) kini memvalidasi `Origin` / `Referer` via `verifyRequestOrigin`.
3. **Validasi Input & Sanitasi HTML:**
   - Seluruh payload divalidasi dengan Zod di sisi server.
   - Konten rich-text disanitasi dengan `sanitize-html` (`sanitizeRichHtml`).
4. **Keamanan Upload & Unduhan:**
   - Berkas disimpan di luar `public/` (`UPLOAD_DIR`) dengan nama UUID acak.
   - Validasi *magic bytes* menolak berkas spoofed (`.php`, `.svg`, HTML).
   - `resolveSafeStoragePath` mencegah *path traversal*.
   - `buildContentDisposition` mensanitasi karakter kutip/newline dan menambahkan `filename*=UTF-8''...`.
   - Pada `GET /api/documents/[id]/download`, berkas dibaca terlebih dahulu sebelum `downloadCount` dinaikkan agar berkas yang hilang tidak menambah statistik palsu.
5. **Security Headers & Environment:**
   - `next.config.ts` menetapkan `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy`.
   - `src/lib/env.ts` menolak `AUTH_SECRET` default di lingkungan `production` (terverifikasi saat `next start` tanpa `AUTH_SECRET`).
