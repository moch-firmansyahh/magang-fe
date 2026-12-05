# Context & Progress Log Proyek Magang

Dokumen ini menjadi sumber kebenaran (*source of truth*) agar AI maupun developer selalu memahami arsitektur, kontrak API, aturan proyek, dan progres pekerjaan di setiap sesi.

> **Instruksi Wajib untuk AI:**
> 1. Pertahankan struktur folder dan konvensi `base-project` yang sudah ada.
> 2. Kerjakan perubahan secara rapi dan selalu perbarui `context.md` setiap kali ada perubahan kode atau keputusan baru.

---

## 1. Informasi Repository Terkait

| Bagian | Path | Stack Utama |
|---|---|---|
| **Frontend** | `C:\Users\Firman\Documents\Magang\fe\base-project` | Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui (Radix), TanStack Query v5, React Hook Form, Zod v4, Axios, Sonner |
| **Backend** | `C:\Users\Firman\Documents\Magang\hono\hono-v2` | Bun, Hono v4 (`hono/jwt`), Drizzle ORM, PostgreSQL, Zod v4, S3 (`s3.service.ts`) |

---

## 2. Struktur Frontend (`base-project`)

Struktur folder utama di `src/`:
- `src/app/` — Halaman App Router. Folder berawalan `_` (`_components/`) bersifat privat per halaman.
  - `/` (`src/app/page.tsx`) — Redirect ke `/tugas`.
  - `/login` (`src/app/login/page.tsx`) — Halaman masuk akun (`POST /auth/login`).
  - `/register` (`src/app/register/page.tsx`) — Halaman registrasi mahasiswa (`POST /auth/register`).
  - `/tugas` (`src/app/tugas/page.tsx`) — Dilindungi `AuthGuard`; form pengumpulan tugas (`POST /submissions/:taskType?`) + filter (`courseCode`, `taskType`) + tabel berpaginasi (`GET /submissions`).
  - `/tugas/[id]` (`src/app/tugas/[id]/page.tsx`) — Dilindungi `AuthGuard`; detail tugas (`GET /submissions/:id`) + preview lampiran & soft delete (`DELETE /submissions/:id`).
  - `/tugas/[id]/edit` (`src/app/tugas/[id]/edit/page.tsx`) — Dilindungi `AuthGuard`; ubah mata kuliah (`X-Course`) dan/atau ganti lampiran (`PUT /submissions/:id`).
- `src/components/ui/` — Komponen primitif shadcn/ui.
- `src/components/shared/` — Komponen bersama (`AuthGuard`, `HeaderNav`, `PasswordInput`, `PageHeader`, `DataTable`, `PaginationControls`, `ConfirmDialog`, `EmptyState`, `ErrorState`).
- `src/constant/` — Konstanta terpusat (`routes.ts`, `endpoint.ts`, `query-keys.ts`, `env.ts`, `pagination.ts`).
- `src/hooks/api/` — Custom hooks TanStack Query (`use-auth.ts`, `use-submissions.ts`).
- `src/lib/` — Utilitas (`auth-storage.ts`, `axios.ts`, `errors.ts`, `format.ts`, `query-client.ts`, `utils.ts`, dan `validations/` untuk schema Zod `api.ts`, `auth.ts`, `submission.ts`).
- `src/providers/` — `QueryProvider` (client-side TanStack Query).
- `src/services/` — Layer pemanggil API via `api` (`auth.service.ts`, `submission.service.ts`).
- `src/types/` — TypeScript types (`base-response.ts`, `auth.ts`, `submission.ts`).

---

## 3. Kontrak Backend (`hono-v2`)

### 3.1. Skema Database (`src/db/schema.ts`)
- **Tabel `users`**: `id`, `publicID` (uuid), `name` (varchar 100, unique), `email` (varchar 150, unique), `nim` (integer, unique), `role` (varchar 50, default `"mahasiswa"`), `passwordHash`, `createdAt`, `updatedAt`, `deletedAt`.
- **Tabel `submissions`**: `id`, `publicID` (uuid), `userId` (FK `users.id`), `courseCode` (varchar 50), `taskType` (varchar 50, nullable), `role` (varchar 50), `nim` (integer), `fileUrl`, `fileKey`, `mimeType`, `fileSize`, `createdAt`, `updatedAt`, `deletedAt`.

### 3.2. Daftar Endpoint
1. `GET /` — Health check (`{ status: "ok", message: "..." }`).
2. `POST /auth/register` — Body JSON `{ name, email, nim, role, password }` (`201`, `400`, `409`).
3. `POST /auth/login` — Body JSON `{ name, password }` → mengembalikan `{ token, tokenType: "Bearer", user }` + cookie HttpOnly `auth_token` (TTL 5 menit).
4. `GET /auth/me` — Protected JWT (`Authorization: Bearer` / cookie `auth_token`) → profil `AuthUserDTO`.
5. `POST /submissions/:taskType?` — Protected JWT; header `X-Course` (wajib dari `COURSE_CODES`), param `:taskType` (opsional dari `TASK_TYPES`), query `role=mahasiswa` & `nim` (> 0), body multipart `file` opsional (JPG/PNG/WEBP/PDF <= 100 KB).
6. `GET /submissions` — Protected JWT; query `page` (>= 1), `limit` (1–100), `courseCode` (opsional), `taskType` (opsional); mengembalikan `data` milik user aktif dan `meta` paginasi (`page`, `limit`, `totalData`, `totalPages`, `hasNextPage`, `hasPrevPage`).
7. `GET /submissions/:id` — Protected JWT; detail 1 tugas aktif milik user (`403` jika bukan pemilik, `404` jika tidak ada).
8. `PUT /submissions/:id` — Protected JWT; header `X-Course` dan/atau body `file` (minimal salah satu dikirim).
9. `DELETE /submissions/:id` — Protected JWT; soft delete (`deletedAt` diisi; file S3 tetap dipertahankan).

### 3.3. Catatan Menjalankan Lokal
- Backend `hono-v2/src/index.ts` mengaktifkan `cors()` dengan `allowHeaders: ["Content-Type", "X-Course", "Authorization"]` dan `credentials: true`.
- Frontend mengarah ke `NEXT_PUBLIC_API_URL` (default `http://127.0.0.1:4000`).
- Axios mengirim `withCredentials: true` dan otomatis melampirkan `Authorization: Bearer <token>` dari `localStorage` (`auth-storage.ts`), serta membersihkan token otomatis saat menerima `401`.

---

## 4. Status Tahapan Pekerjaan

- [x] **Tahap 1 — Migrasi Kontrak API dari `messages` ke `auth` & `submissions` (`hono-v2`)**
  - Menghapus modul `/pesan` & `messages` lama.
  - Menambahkan autentikasi JWT (`/login`, `/register`, `/auth/me`, Bearer interceptor & `AuthGuard`).
  - Menambahkan CRUD pengumpulan tugas lengkap (`/tugas`, `/tugas/[id]`, `/tugas/[id]/edit`) dengan filter `courseCode`/`taskType` dan paginasi server.

---

## 5. Progress Log

### 2026-11-30 — Penyesuaian Penuh ke Backend `hono-v2` (Auth + Pengumpulan Tugas)
- **Dihapus:** `src/app/pesan/`, `src/hooks/api/use-messages.ts`, `src/lib/validations/message.ts`, `src/services/message.service.ts`, `src/types/message.ts`.
- **Ditambahkan:**
  - `src/types/auth.ts`, `src/types/submission.ts`
  - `src/lib/auth-storage.ts`, `src/lib/validations/auth.ts`, `src/lib/validations/submission.ts`
  - `src/services/auth.service.ts`, `src/services/submission.service.ts`
  - `src/hooks/api/use-auth.ts`, `src/hooks/api/use-submissions.ts`
  - `src/components/shared/header-nav.tsx`, `src/components/shared/auth-guard.tsx`
  - `src/app/login/`, `src/app/register/`, `src/app/tugas/` (termasuk `[id]` dan `[id]/edit`)
- **Diubah:**
  - `src/constant/endpoint.ts`, `src/constant/routes.ts`, `src/constant/query-keys.ts`, `src/constant/pagination.ts`
  - `src/types/base-response.ts`, `src/lib/axios.ts`
  - `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`, `package.json` (`typecheck` script).
