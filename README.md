# Si Wadai

Wadah Aspirasi & Aduan Warga — **Latest Release:** [`v0.2.1`](https://github.com/tnnz20/si-waday/releases/tag/v0.2.1).

---

## Stack

- **Framework & Server:** React Router v8.5 (Framework Mode), Express 5 (`server.mjs`)
- **UI, Maps & Styling:** React v19, Tailwind CSS v4, shadcn/ui, Lucide React, Leaflet
- **Database & ORM:** PostgreSQL 16 (Alpine), Drizzle ORM (`drizzle-orm`, `drizzle-kit`), `postgres`
- **Tooling & Testing:** Vite v8, TypeScript 5.9, ESLint 10, Prettier, Node.js test runner (`tsx --test`)
- **Logging & Validation:** Winston, Zod v4
- **Infrastructure:** Podman / Docker Compose, Node.js `26.15.1-alpine` container (`Dockerfile`), GitHub Actions (`.github/workflows/deploy.yml`)

---

## Project Structure

```text
.
├── .github/workflows/     # CI/CD release deployment workflow (deploy.yml)
├── app/
│   ├── components/        # Domain widgets (aspiration, dashboard/admin, home, layout, settings, shared, ui)
│   ├── constants/         # Application constants & datasets (tapin, admin-data, navigation, faq)
│   ├── db/
│   │   ├── migrations/    # Generated Drizzle SQL migrations
│   │   ├── schema/        # PostgreSQL table & relation definitions
│   │   └── index.server.ts# Drizzle database singleton
│   ├── hooks/             # Custom React hooks
│   ├── layouts/           # Route shell layouts with <Outlet /> (home, form, auth, settings, admin)
│   ├── lib/               # Server & shared helpers (auth, session, settings, ticket, audit, upload, logger, maps)
│   ├── middleware/        # React Router server middleware
│   ├── routes/            # Route modules (home, auth/*, form/*, settings/*, dashboard/*, uploads.tsx)
│   ├── schema/            # Zod validation schemas (auth.ts, form.ts, settings.ts, ticket.ts, user.ts)
│   ├── types/             # Shared TypeScript interfaces & types (aspiration.ts, settings.ts, ui.ts)
│   ├── app.css            # Tailwind CSS v4 theme tokens & styles
│   ├── root.tsx           # Root HTML document shell & middleware registration
│   └── routes.ts          # Route manifest configuration
├── storage/
│   └── uploads/           # Persistent uploaded avatars, KTP, photos & documents (outside public/)
├── scripts/
│   ├── data/              # Source CSV datasets (dprd-tapin-members.csv, moderators.csv)
│   ├── csv.ts             # Native Node.js CSV parser
│   ├── db.ts              # Standalone script DB connector (supports --ssh)
│   ├── migrate.ts         # Drizzle migration runner (local & SSH tunnel)
│   ├── seed.ts            # Master database seeder
│   ├── seed-admin.ts      # Super Admin seeder (.env)
│   ├── seed-moderators.ts # Regional moderators seeder (CSV)
│   ├── seed-representatives.ts # Regions & DPRD/DPR RI legislators seeder (CSV)
│   ├── seed-tickets.ts    # Sample citizen tickets & CSAT feedbacks seeder
│   └── tunnel.ts          # SSH port forwarder (ssh2)
├── tests/                 # Automated unit & integration tests (tsx --test)
├── .env.example           # Environment template
├── compose.yaml           # Podman / Docker Compose configuration
├── Dockerfile             # Multi-stage production container image
├── drizzle.config.ts      # Drizzle Kit configuration
├── Makefile               # Developer task automation
├── package.json           # Dependencies and npm scripts
├── react-router.config.ts # React Router build config
├── server.mjs             # Production Express server (trust proxy & ALLOWED_ACTION_ORIGINS)
└── README.md
```

---

## Prerequisites

- **Node.js:** `v24.0.0` or newer
- **npm:** `v10` or newer
- **Podman** (default) or **Docker & Docker Compose**
- **GNU Make:** Optional (for `make` shortcuts)

---

## How to Run This Project

### 1. Set Up Environment

```bash
cp .env.example .env
```

Review `.env` and configure `JWT_SECRET`, `ADMIN_*`, `DEFAULT_USER_PASSWORD`, and discrete `POSTGRES_*` credentials. Optionally set `UPLOAD_DIR` to override the default `./storage/uploads` directory. Leave `SSH_*` / `SSH_POSTGRES_*` blank unless running remote `--ssh` migrations or seeds.

### 2. Start PostgreSQL Container

```bash
# Default uses Podman:
make compose-up

# Or with Docker:
make compose-up engine=docker
```

### 3. Install Dependencies

```bash
make install
# or: npm install
```

### 4. Run Database Migrations

```bash
make db-migrate
# or: npm run db:migrate

# Remote DB over SSH tunnel:
make db-migrate ssh=true
```

### 5. Seed Initial Data (Optional)

```bash
# Run all seeders (regions, legislators, admin, moderators, sample tickets):
make db-seed

# Or run individual seeders:
make db-seed-representatives
make db-seed-admin
make db-seed-moderators
make db-seed-tickets
```

_(Append `ssh=true` to any `make db-seed*` target to run over an SSH tunnel.)_

### 6. Start Development or Production Server

```bash
# Development server (http://localhost:5173)
make dev

# Production build & server (http://localhost:3000)
make build
make start
```

---

## Available Commands (Makefile)

| Makefile Target                           | Underlying Command                           | Description                                                    |
| :---------------------------------------- | :------------------------------------------- | :------------------------------------------------------------- |
| `make install`                            | `npm install`                                | Install npm dependencies                                       |
| `make dev`                                | `npm run dev`                                | Start React Router dev server on port `5173`                   |
| `make build`                              | `npm run build`                              | Build production client and server bundles                     |
| `make start`                              | `npm run start`                              | Start production Express server (`node ./server.mjs`)          |
| `make test`                               | `npm test`                                   | Run unit & integration tests (`tsx --test tests/**/*.test.ts`) |
| `make typecheck`                          | `npm run typecheck`                          | Generate React Router types and run `tsc`                      |
| `make lint`                               | `npm run lint`                               | Run ESLint checks                                              |
| `make lint-fix`                           | `npm run lint:fix`                           | Auto-fix ESLint issues                                         |
| `make format`                             | `npm run format`                             | Format files with Prettier                                     |
| `make format-check`                       | `npm run format:check`                       | Check Prettier formatting                                      |
| `make compose-up [engine=docker]`         | `podman compose up -d`                       | Start Compose PostgreSQL container (default: `podman`)         |
| `make compose-down [engine=docker]`       | `podman compose down`                        | Stop Compose services (default: `podman`)                      |
| `make db-generate`                        | `npm run db:generate`                        | Generate Drizzle SQL migration files                           |
| `make db-migrate [ssh=true]`              | `npm run db:migrate [-- --ssh]`              | Apply Drizzle migrations locally or over SSH                   |
| `make db-push`                            | `npm run db:push`                            | Push schema changes directly without migration files           |
| `make db-studio`                          | `npm run db:studio`                          | Launch Drizzle Studio                                          |
| `make db-seed [ssh=true]`                 | `npm run db:seed [-- --ssh]`                 | Run full database seeder orchestrator                          |
| `make db-seed-admin [ssh=true]`           | `npm run db:seed:admin [-- --ssh]`           | Seed Super Admin user from `.env`                              |
| `make db-seed-representatives [ssh=true]` | `npm run db:seed:representatives [-- --ssh]` | Seed regions & DPRD/DPR RI legislators from CSV                |
| `make db-seed-moderators [ssh=true]`      | `npm run db:seed:moderators [-- --ssh]`      | Seed regional moderators from CSV                              |
| `make db-seed-tickets [ssh=true]`         | `npm run db:seed:tickets [-- --ssh]`         | Seed sample citizen tickets & CSAT feedbacks                   |
