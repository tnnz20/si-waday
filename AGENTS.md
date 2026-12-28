# Agent Instructions

## Repository

- **Project:** **Si Wadai** (`si-waday` — Wadah Aspirasi & Aduan Warga).
- **Architecture:** Full-stack React Router v8.5 in Framework Mode, powered by Vite v8, React 19, and Tailwind CSS v4.
- **Runtime:** Node.js `>=24.0.0` (Alpine container runtime: `node:26.15.1-alpine`).
- **Database:** PostgreSQL 16 (Alpine) via discrete credentials and Drizzle ORM (`postgres` driver).

---

## Directory Structure & Responsibilities

```text
.
├── app/
│   ├── components/
│   │   ├── dashboard/admin/   # Admin dashboard widgets & tab views (overview, aspirations, complaints, satisfaction, ticket-detail/*, user tables & modals)
│   │   ├── aspiration/        # Multi-step wizard widgets (identity, proposal, complaint, map-picker, photo-dropzone, region-selector, document-field, feedback-dialog, submission-success-card)
│   │   ├── home/              # Landing page sections & presentation widgets (hero, stats, features, faq)
│   │   ├── layout/            # Structural layout blocks (navbar, footer, admin-sidebar, breadcrumbs)
│   │   │   └── admin-sidebar/ # Decomposed sidebar subcomponents (header, nav, user-menu, types)
│   │   ├── settings/          # Account settings widgets (settings-sidebar, profile-settings-form, password-settings-form)
│   │   ├── shared/            # Reusable UI components shared across 2+ routes (table-pagination, status-pill, ticket-status-badge, account-status-badge, logout-confirm-dialog)
│   │   └── ui/                # shadcn/ui primitive components (button, dialog, sonner, input, avatar, tooltip, etc.)
│   ├── constants/             # Static constants & datasets (aspirations.ts, faq.ts, navigation.ts, tapin.ts, admin-data.ts)
│   ├── db/
│   │   ├── migrations/        # Generated SQL migrations and metadata snapshots
│   │   ├── schema/            # Drizzle table schema definitions (*.ts)
│   │   └── index.server.ts    # Drizzle client singleton with discrete credentials
│   ├── hooks/                 # Custom React client hooks (use-ticket-survey.ts, use-ticket-table-pagination.ts)
│   ├── layouts/               # Route shell layouts with <Outlet /> (home-layout.tsx, form-layout.tsx, admin-layout.tsx, auth-layout.tsx, settings-layout.tsx)
│   ├── lib/                   # Helpers (cn(), logger.server.ts, auth.server.ts, session.server.ts, settings.server.ts, upload.server.ts, audit.server.ts, ticket.server.ts, ticket-form.ts, image-compressor.ts, map-utils.ts)
│   ├── middleware/            # React Router 8 server middlewares (logger.server.ts, auth, etc.)
│   ├── routes/                # Route modules (loaders, actions, page components)
│   │   ├── auth/              # Auth routes (login.tsx, logout.tsx)
│   │   ├── dashboard/         # Nested dashboard routes (overview, complaints, aspirations, satisfaction, users-*, users-*-detail)
│   │   ├── form/              # Dedicated public form & receipt routes (aspiration.tsx, complaint.tsx, success.tsx)
│   │   ├── settings/          # Authenticated account settings routes (index.tsx, profile.tsx, password.tsx)
│   │   └── home.tsx           # Landing page route
│   ├── schema/                # Zod validation schemas (auth.ts, form.ts, settings.ts, ticket.ts, user.ts)
│   ├── types/                 # Shared TypeScript interfaces & types (aspiration.ts, settings.ts, ui.ts)
│   ├── app.css                # Tailwind CSS v4 imports, theme tokens & shadcn variables
│   ├── root.tsx               # Root document layout, HTML shell, and global middleware
│   └── routes.ts              # Route manifest & URL configuration
├── storage/
│   └── uploads/               # Persistent uploaded files outside public/ (avatars/, ktp/, photos/, documents/)
├── scripts/
│   ├── data/                  # Source CSV datasets (dprd-tapin-members.csv, moderators.csv)
│   ├── csv.ts                 # Native Node.js CSV parsing utility
│   ├── db.ts                  # Database connection utility for standalone scripts
│   ├── migrate.ts             # Programmatic migration runner (supports local & SSH tunnel)
│   ├── seed.ts                # Master database seeder orchestrator
│   ├── seed-admin.ts          # Super admin seeder (from .env)
│   ├── seed-moderators.ts     # Regional moderators seeder (from CSV)
│   ├── seed-representatives.ts# DPRD & DPR RI representatives seeder (from CSV)
│   ├── seed-tickets.ts        # Sample citizen tickets & CSAT feedbacks seeder
│   └── tunnel.ts              # SSH port forwarding utility (ssh2)
├── tests/                     # Automated unit & integration tests (tsx --test tests/**/*.test.ts)
├── compose.yaml               # Container configuration for PostgreSQL
├── Dockerfile                 # Multi-stage production container
├── drizzle.config.ts          # Drizzle Kit configuration (PostgreSQL dialect)
├── Makefile                   # Developer task automation
├── server.mjs                 # Production Express server (trust proxy & ALLOWED_ACTION_ORIGINS)
└── README.md                  # Project overview and run guides
```

---

## Rules of Thumb & Engineering Directives

### 1. Routing & Route Modules (React Router Framework Mode)

- **Official Documentation & Reference:** [React Router Docs](https://reactrouter.com/home).
- Define all routes in [`app/routes.ts`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/routes.ts) using `@react-router/dev/routes` helpers (`index`, `route`, `layout`, `prefix`).
- Wrap route groups inside persistent layout shells using `layout()`:
  ```tsx
  layout('layouts/home-layout.tsx', [
    index('routes/home.tsx'),
  ]),
  layout('layouts/form-layout.tsx', [
    ...prefix('form', [
      route('aspiration', 'routes/form/aspiration.tsx'),
      route('complaint', 'routes/form/complaint.tsx'),
      route('success/:ticketNumber', 'routes/form/success.tsx'),
    ]),
  ]),
  layout('layouts/auth-layout.tsx', [
    route('auth/login', 'routes/auth/login.tsx'),
    route('auth/logout', 'routes/auth/logout.tsx'),
  ]),
  layout('layouts/settings-layout.tsx', [
    route('settings', 'routes/settings/index.tsx'),
    route('settings/profile', 'routes/settings/profile.tsx'),
    route('settings/password', 'routes/settings/password.tsx'),
  ]),
  layout('layouts/admin-layout.tsx', [
    route('dashboard', 'routes/dashboard/overview.tsx'),
    ...prefix('dashboard/complaints', [
      index('routes/dashboard/complaints.tsx'),
      route(':ticketNumber', 'routes/dashboard/complaints-detail.tsx'),
    ]),
    ...prefix('dashboard/aspirations', [
      index('routes/dashboard/aspirations.tsx'),
      route(':ticketNumber', 'routes/dashboard/aspirations-detail.tsx'),
    ]),
    route('dashboard/satisfaction', 'routes/dashboard/satisfaction.tsx'),
    ...prefix('dashboard/users', [
      route('legislators', 'routes/dashboard/users-legislators.tsx'),
      route('legislators/:slug', 'routes/dashboard/users-legislators-detail.tsx'),
      route('moderators', 'routes/dashboard/users-moderators.tsx'),
      route('moderators/:slug', 'routes/dashboard/users-moderators-detail.tsx'),
    ]),
  ]),
  ```
- Route files must live inside [`app/routes/`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/routes/).
- Route-level code splitting is **automatic**; do not wrap route modules with manual `React.lazy()`.
- Always import and type route functions using auto-generated types from `./+types/<route-filename>`:
  ```tsx
  import type { Route } from './+types/home';
  export const meta: Route.MetaFunction = () => [...];
  export async function loader({ request }: Route.LoaderArgs) { ... }
  export async function action({ request }: Route.ActionArgs) { ... }
  export default function Home({ loaderData }: Route.ComponentProps) { ... }
  ```
- Use React Router `<Link>` and `<NavLink>` for client-side navigation (e.g. `<Link to="/form/aspiration">`). Use hash anchor links for in-page section scrolling (e.g. `<Link to="/#tentang">`).
- Use `useNavigation().state` in [`app/root.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/root.tsx) for page transition indicators.
- Use `HydrateFallback` for routes requiring client-side initialization skeletons.

### 2. Layout Architecture (`app/layouts/` vs `app/components/layout/`)

- **`app/layouts/` (Route Layout Shells)**:
  - Registered via `layout(...)` in `app/routes.ts`.
  - Must render React Router v8 `<Outlet />` to host active child routes.
  - Hosts persistent page chrome (`Navbar`, `Footer`, `AdminSidebar`) and layout-level providers (such as Sonner's `<Toaster />`).
  - Examples: [`app/layouts/home-layout.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/layouts/home-layout.tsx), [`app/layouts/form-layout.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/layouts/form-layout.tsx), [`app/layouts/admin-layout.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/layouts/admin-layout.tsx), [`app/layouts/auth-layout.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/layouts/auth-layout.tsx), [`app/layouts/settings-layout.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/layouts/settings-layout.tsx).
- **`app/components/layout/` (Structural Layout Blocks)**:
  - Reserved for reusable visual layout blocks: `Navbar`, `Footer`, `AdminSidebar`, `Breadcrumbs`.
  - Complex widgets decompose into subdirectories (e.g., `app/components/layout/admin-sidebar/`).
  - Consumed by route layouts across the application.

### 3. Components Organization & shadcn/ui

- **`app/components/ui/`**: Reserved exclusively for official shadcn/ui primitives (`Button`, `Dialog`, `DropdownMenu`, `Accordion`, `Sonner`, `Card`, `Badge`, `Switch`, `Select`, `Input`, `Textarea`, `Avatar`, `Tooltip`).
  - **Official Component Documentation & Source Reference:** [shadcn/ui Components](https://ui.shadcn.com/docs/components).
  - **Strict rule against custom primitives:** Never invent or build custom primitive components by yourself (e.g. manual dropdowns, floating menus, custom backdrops, or bespoke select boxes). Always refer to and install official shadcn/ui component specifications backed by `@radix-ui` primitives.
  - Standard shadcn primitives use `React.forwardRef` and are excluded from React 19 ref refactorings.
  - When adapting styling, use the `cn()` utility (`app/lib/utils.ts`) at the component call site or configure custom primitive defaults.
- **`app/components/<domain>/`**: Domain/page presentation widgets belong in domain folders (e.g., `app/components/home/`, `app/components/aspiration/`, `app/components/dashboard/admin/`).
- **`app/components/shared/`**: Reusable custom components utilized by two or more distinct features/routes.
- **`app/types/` & `app/constants/`**: Keep data structures and static mock datasets centralized in dedicated files (e.g., `app/types/aspiration.ts`, `app/constants/tapin.ts`, `app/constants/admin-data.ts`). Do not mix static content inside route component files.

### 4. Global Toast Notifications (Sonner)

- Standardized on **shadcn `sonner`** via `<Toaster position="bottom-right" richColors />` mounted inside persistent layout shells (`home-layout.tsx`, `form-layout.tsx`, `admin-layout.tsx`, `auth-layout.tsx`, `settings-layout.tsx`).
- Never build custom floating toast containers or pass toast state down through prop drilling.
- Dispatch toast notifications imperatively from anywhere:
  ```typescript
  import { toast } from 'sonner';

  toast.success('Aspirasi Terkirim!', {
    description: 'Laporan Anda telah berhasil dicatat dengan ID ASP-2026-1001.',
  });
  ```

### 5. Tailwind CSS v4 & Canonical Classes (`suggestCanonicalClasses`)

- **Strictly enforce canonical classes**: Never use arbitrary bracket classes when standard Tailwind v4 utilities or project tokens exist:
  - Use `min-h-dvh` instead of arbitrary `min-h-[100dvh]`.
  - Use `bg-background` (or semantic `bg-warm-100`) instead of arbitrary `bg-[#FAF5F0]`.
  - Use `text-2xs` (0.625rem / 10px) instead of arbitrary `text-[10px]`.
  - Use `text-xs-tight` (0.6875rem / 11px) instead of arbitrary `text-[11px]`.
  - Use project color tokens (`border-warm-200`, `bg-darknavy-900`, `text-accent-500`) instead of raw hex values (`border-[#e8dbcb]`, `bg-[#191b24]`).
- Design tokens and shadcn custom properties are mapped in `:root` and `@theme inline` in [`app/app.css`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/app.css).

### 6. Client-Side & Server-Side File Uploads (`URL.revokeObjectURL`, `image-compressor.ts` & `upload.server.ts`)

- **Client-Side File Uploads, Compression & Memory Management**:
  - Image uploads (`IdentityStep` KTP & `PhotoDropzone`) run canvas WebP/JPEG downscaling via `compressImageFile()` in [`app/lib/image-compressor.ts`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/lib/image-compressor.ts) before creating object preview URLs.
  - Always verify whether an existing preview URL begins with `blob:`, and revoke obsolete URLs via `URL.revokeObjectURL(url)` on replacement, removal, or unmount (`useRevokeBlobUrlsOnUnmount`).
  - Document uploaders (`SupportingDocumentField`) must clear both `File` state and `<input type="file">` ref `.value` on delete or validation failure so deleted files cannot re-upload.
- **Server-Side File Persistence (`app/lib/upload.server.ts` & `app/routes/uploads.tsx`)**:
  - Uploaded files are stored outside `public/` under `storage/uploads/` (overridable via `UPLOAD_DIR`; mounted as `uploads-data:/app/storage/uploads` in `compose.yaml`) and served through the resource route `/uploads/:category/:filename` ([`app/routes/uploads.tsx`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/routes/uploads.tsx)).
  - `server.mjs` skips `express.static('public')` for `/uploads/*` so private attachments (`ktp`, `photos`, `documents`) always require authentication + `canUserAccessTicketAttachment()` scope authorization and return `Cache-Control: private, no-store` + `X-Content-Type-Options: nosniff` (while `avatars` remain publicly cacheable).
  - `saveAvatarFile()` validates avatar uploads against `image/jpeg`, `image/png`, `image/webp` (max 2MB) and saves to `storage/uploads/avatars/`.
  - `saveAttachmentFile()` & `extractTicketAttachments()` validate citizen ticket uploads across `ktp` (`storage/uploads/ktp/`, max 5MB), `photo` (`storage/uploads/photos/`, max 5MB), and `document` (`storage/uploads/documents/`, max 10MB), reject invalid MIME types or ephemeral `blob:` URLs, and roll back partial saved files cleanly when any attachment fails.
  - Generates secure random UUID filenames and validates resolved paths via `resolveUploadFilePath()` to prevent collisions and path traversal attacks.

### 7. Avoid Barrel Files (`bundle-barrel-imports`)

- **Do not create single re-export `index.ts` files** (e.g. `app/middleware/index.ts` or `app/db/schema/index.ts`).
- Consumers must import directly from module files:
  - `import { requestLogger } from '@/middleware/logger.server';`
  - `import { users } from '~/db/schema/schema';`
  - `import * as schema from './schema/schema';`
- This ensures maximum tree-shaking efficiency and avoids bundle bloat.

### 8. JSX & Conditional Rendering (`rendering-conditional-render`)

- Never use `&&` for conditional JSX rendering when the condition can be a number, string, or falsy primitive (`{count && <Badge />}` can render `0`).
- Always use explicit ternary expressions:
  ```tsx
  {
    error ? <ErrorMessage message={error} /> : null;
  }
  {
    stack ? (
      <pre>
        <code>{stack}</code>
      </pre>
    ) : null;
  }
  ```

### 9. TypeScript Best Practices (`typescript-advanced-types`)

- Avoid double unsafe casting (`globalThis as unknown as { ... }`).
- For global singletons, use ambient declarations:
  ```typescript
  declare global {
    var __postgresClient: postgres.Sql | undefined;
  }
  ```
- Use type guards (`instanceof`, `typeof`, discriminated unions) instead of unchecked type assertions:
  ```typescript
  const status = response instanceof Response ? response.status : 200;
  ```

### 10. Database & Drizzle ORM

- **No `DATABASE_URL`**: Never introduce monolithic connection strings. The project uses discrete environment variables:
  `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_HOST_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`.
- Drizzle schemas live in [`app/db/schema/`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/db/schema/) and are registered directly with the client in [`app/db/index.server.ts`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/db/index.server.ts).
- Migrations are generated into `app/db/migrations/` via `npm run db:generate` (`make db-generate`).
- Migrations support SSH tunneling for remote deployment:
  - Local migration: `make db-migrate` (or `npm run db:migrate`)
  - Remote migration over SSH: `make db-migrate ssh=true` (or `npm run db:migrate -- --ssh`)
  - SSH tunnel credentials use `SSH_*` and `SSH_POSTGRES_*` variables in `.env`.
- **Database Seeding & CSV Datasets**:
  - Master seeder: `npm run db:seed` (`make db-seed`).
  - Granular seeders: `npm run db:seed:admin`, `npm run db:seed:representatives`, `npm run db:seed:moderators`, `npm run db:seed:tickets` (all support `ssh=true`).
  - Source data for representatives and moderators are stored as CSV files in [`scripts/data/`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/scripts/data/) and parsed at runtime via [`scripts/csv.ts`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/scripts/csv.ts). Never maintain hardcoded array constants for tabular seed data.
- **Public Citizen Ticket Privacy (`ticket.server.ts`)**:
  - Public ticketing/tracking UI (`TrackModal`, `POST /`, `#lacak-tiket`) is removed on public pages; `/form/success/:ticketNumber` returns only minimal confirmation metadata (`{ confirmation: { type, rating } }`) via `getPublicTicketWithFeedback()` without exposing `ticketNumber`, `maskedNik`, or citizen details. Server helpers `getPublicTicketByNumber()` and `getPublicTicketWithFeedback()` continue to apply strict column projection and server-side `maskNik()`, never exposing `reporterNik`, `reporterPhone`, `reporterEmail`, `reporterAddress`, `idCardUrl`, or `assignedTo`.
  - Public `/form/aspiration` (`loader()` & `action()`) is scoped strictly to Kabupaten Tapin DPRD (`regions.type = 'dapil_dprd'`, `users.role = 'dprd'`, Dapil Tapin 1–3), while `/dashboard/users/legislators` manages both DPRD Tapin and DPR RI (`Dapil Kalimantan Selatan I`).
- **Audit Logging Subsystem (`audit_logs`)**:
  - Administrative operations (status toggle, password reset, profile update, user deletion/restoration, user creation, avatar upload, and login/logout events) are tracked in the `audit_logs` table.
  - Enumerated in `audit_action` enum: `USER_CREATE`, `USER_LOGIN`, `USER_LOGOUT`, `STATUS_CHANGE`, `PASSWORD_RESET`, `PROFILE_UPDATE`, `AVATAR_UPLOAD`, `USER_DELETE`, `USER_RESTORE`.
  - Captured via `createAuditLog()` in [`app/lib/audit.server.ts`](file:///c:/Users/tnnz/Documents/projects/freelancer/si-waday/app/lib/audit.server.ts) with JSONB `details` (before/after snapshots) wrapped in fail-safe try/catch so audit failures never break primary user actions.
- **Default User Password Policy (`DEFAULT_USER_PASSWORD`)**:
  - Passwords generated during user creation (`CreateUserDialog`) or password reset actions are strictly sourced from `process.env.DEFAULT_USER_PASSWORD`.
  - Never introduce insecure fallback passwords in application code. If `DEFAULT_USER_PASSWORD` is missing in the environment, the action must fail closed and return an explicit error notification.

### 11. Containerization, Compose & CI/CD

- Default local container engine is **Podman**.
- `compose.yaml` services: `postgres` service on top attached to `si-waday-net` network with persistent volume `postgres-data`.
- In repository `compose.yaml`, the `app` service is kept commented out for local database-only development, and uncommented on the VPS for full stack orchestration.
- **Full-Stack Container Architecture:** The application image (`Dockerfile`) uses `node:26.15.1-alpine` running `node ./server.mjs` (Express with `trust proxy` enabled and optional `ALLOWED_ACTION_ORIGINS`) on port 3000 under `NODE_ENV=production`. Node.js acts as the native web server; do not bundle Nginx inside the container.
- **CI/CD Deployment:** Automated GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and publishes container images to GHCR (`ghcr.io/<repo>/app`) on release tags (`v*.*.*`) or manual dispatch, and deploys via SSH using Podman.
- Makefile supports switching engine:
  - Default: `make compose-up` / `make compose-down` (executes `podman compose`)
  - Docker: `make compose-up engine=docker` / `make compose-down engine=docker` (executes `docker compose`)

### 12. Minimalism & YAGNI (`ponytail`)

- Follow the simplicity ladder:
  1. Does this need to exist? (Skip speculative code).
  2. Does an existing helper/type in this repo solve it?
  3. Does standard library or native platform solve it?
  4. Does an installed package solve it?
  5. Shortest diff wins.
- Do not create empty boilerplate, placeholder types, or unrequested scaffolding.

### 13. Git Commits (`caveman-commit`)

- Follow Conventional Commits format: `<type>(<scope>): <summary>`
- Types: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `chore`, `build`, `ci`, `style`, `revert`.
- Imperative mood, ≤50-72 characters, no trailing period.
- No AI attribution, no filler. Body only for breaking changes or non-obvious rationale.

### 14. Form Validation & Zod Schemas (`app/schema/`)

- **Mandatory Zod Validation**: All application forms (authentication, user creation/modification, citizen aspirations, complaints) MUST be strictly validated using Zod schemas located in `app/schema/` (e.g., `app/schema/auth.ts`, `app/schema/user.ts`).
- **End-to-End Validation**:
  - **Server-Side**: Route `action` functions must validate raw `FormData` via `schema.safeParse()`. If invalid, return HTTP status 400 with structured `fieldErrors` (`{ [fieldName]: errorMessage }`).
  - **Client-Side**: Forms must validate on submit with `schema.safeParse()` for instant feedback and clear errors on input change.
- **Field-Level Error Rendering**:
  - Always render error messages directly at the bottom of the corresponding input field using `text-2xs font-semibold text-rose-500` (or `text-red-500`).
  - Highlight the input border when an error exists: `border-rose-500 focus-visible:ring-rose-500`.
  - Set `aria-invalid="true"` and `aria-describedby="<field>-error"` for accessibility.
  - Never rely solely on generic top banners or browser native tooltips (`noValidate` attribute recommended on `<Form>`).

---

## Verification & Quality Gates

Before pushing code or claiming completion, execute all quality gates:

```bash
# 1. Format with Prettier
npm run format
npm run format:check

# 2. Lint with ESLint 9
npm run lint

# 3. Type check React Router types & TypeScript
npm run typecheck

# 4. Run unit & integration tests (clean up any inserted DB rows in test.after)
npm test

# 5. Production build check
npm run build
```
