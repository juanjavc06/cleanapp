# Documentation moved

This file is kept for backwards compatibility. Please refer to the centralized docs:

- DOCS index: ./DOCS/README.md
- Backend docs: ./DOCS/backend.md
- Frontend docs: ./DOCS/frontend.md
- Database schemas and relations: ./backend/README.database.md

# LeadConnect Monorepo – Agents Overview and Glossary

This monorepo contains two primary applications that work together:

- Backend: NestJS API (Node.js) that exposes authentication, users, roles, projects, and file storage features.
- Frontend: Next.js web app that consumes the API and provides the user interface.

---

## Projects Overview

### Backend (NestJS)
- Framework: NestJS (TypeScript) with Express adapter.
- Database: MongoDB via Mongoose.
- Storage: Pluggable file storage (in-memory or MinIO/S3-compatible) through a Files module abstraction.
- Validation: Class-validator + class-transformer via global ValidationPipe.
- CORS: Enabled for browser access.
- Entry: `src/main.ts`
- Root Module: `src/app.module.ts`

Use cases provided:
- Authentication (sessions, password flows)
- Users management
- Roles and authorization-related entities
- Projects domain
- File storage (upload, retrieve, delete) with a repository + service layer

### Frontend (Next.js)
- Framework: Next.js 15 (React 19) with the App Router.
- Styling: Tailwind CSS (v4) and shadcn/ui components.
- Form handling and validation: React Hook Form + Zod.
- UI utilities: Lucide icons, Radix primitives.
- Structure organized by features (auth, users) and shared components.

---

## Run and Development

From the repository root:
- Install all dependencies: `npm i`
- Run both (backend first, then frontend): `npm run dev`
- Run backend only (dev): `npm run dev:backend`
- Run frontend only (dev): `npm run dev:frontend`

---

## Glossary – Backend Folder Tree and Explanations

```
backend/
  package.json              # Backend scripts and dependencies (NestJS app)
  src/
    main.ts                 # Application bootstrap (NestFactory, CORS, pipes, listen)
    app.module.ts           # Root module, wires Mongoose and feature modules
    modules/
      auth/                 # Authentication domain (DTOs, services, repositories, tests)
      projects/             # Projects domain (schemas, repositories, services, controllers)
      roles/                # Roles domain (role management)
      storage/              # Files module (DB schema, storage adapters, service, controller)
        application/
          interfaces/
            file-storage.interface.ts  # Contract for storage adapters
          services/
            file.service.ts            # Orchestrates file operations (upload/get/delete)
        domain/
          entities/
            file.entity.ts             # File domain entity (metadata representation)
        infrastructure/
          database/
            schemas/
              file.schema.ts           # Mongoose schema for File
            repositories/
              file.repository.ts       # Data access for File
              tests/                   # Storage repository tests
          storage/
            in-memory-storage.adapter.ts  # In-memory adapter for local/dev
            minio-storage.adapter.ts      # MinIO/S3-compatible adapter
        presentation/
          controllers/
            file.controller.ts         # REST endpoints for file operations
      users/                # Users domain (models, repositories, services, tests)
```

- main.ts: Starts the Nest application, sets pipes and CORS, then listens on configured port.
- app.module.ts: Connects to MongoDB using `MONGO_URI` and imports feature modules.
- storage.module.ts: Registers the storage adapter based on `STORAGE_DRIVER` (memory | minio).
- minio-storage.adapter.ts: Uses MinIO client to ensure a bucket and perform I/O.

Environment variables commonly used:
- `PORT`: Backend port (default may vary per code; configure as needed).
- `MONGO_URI`: MongoDB connection string.
- Storage (MinIO): `STORAGE_DRIVER=minio`, `MINIO_ENDPOINT`, `MINIO_PORT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `STORAGE_BUCKET`.

---

## Glossary – Frontend Folder Tree and Explanations

```
frontend/
  package.json              # Frontend scripts and dependencies (Next.js app)
  env.local                 # Local environment variables for the frontend
  src/
    app/                    # Next.js App Router pages and layouts
      layout.tsx            # Root layout (providers, theme, global UI wrappers)
      page.tsx              # Landing/root page
      globals.css           # Global styles
      admin/                # Admin area routes
        layout.tsx          # Admin layout (nav/sidebar)
        roles/page.tsx      # Roles management page
        usuarios/page.tsx   # Users management page
      auth/                 # Authentication routes
        login/page.tsx      # Login page
        register/page.tsx   # Registration page
        recovery/page.tsx   # Recovery (forgot password) page
        reset/page.tsx      # Password reset page
      connect/
        dashboard/page.tsx  # Application dashboard
    components/
      admin/                # Admin layout components (navbar, sidebar)
      ui/                   # shadcn/ui components (buttons, dialogs, inputs, etc.)
    features/
      auth/
        components/         # Auth-specific UI (forms)
        dtos/               # Data transfer objects for auth
        models/             # Auth models (e.g., response types)
        providers/          # Auth provider (context/state)
        schemas/            # Validation schemas (Zod)
        services/           # API calls for auth
      users/
        models/             # User models
        services/           # API calls for users
    hooks/
      use-mobile.ts         # Custom hook for responsive behavior
    lib/
      fetcher.ts            # HTTP client wrappers/fetch utilities
      utils.ts              # Shared utility functions
    models/
      role.model.ts         # Role model
```

Conventions:
- Components are colocated under `src/components` and feature-specific UI under `src/features/*/components`.
- Network layer lives in `src/features/*/services` and `src/lib/fetcher.ts`.
- Environment for API URL: `NEXT_PUBLIC_API_URL`.

---

## Cross-App Conventions and Notes

- Root scripts use `concurrently` and `wait-on` so the frontend waits for the backend to be ready.
- Ensure backend and frontend environment variables are set according to your local setup.
- Recommended ports:
  - Backend: 3000 (or 3001 as configured; keep root scripts in sync)
  - Frontend: Next dev server default (e.g., 3000 or 5173 depending on config)

---

## Useful Commands

From repository root:
- Install dependencies for all apps: `npm i`
- Run backend only (dev): `npm run dev:backend`
- Run frontend only (dev): `npm run dev:frontend`
- Run both in dev: `npm run dev`

Backend only (inside `backend/`):
- Development: `npm run start:dev`
- Production: `npm run start` (after build)

Frontend only (inside `frontend/`):
- Development: `npm run dev`
- Production: `npm start` (after build)
