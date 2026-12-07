# AURA Administrator Application

The AURA admin frontend is a dedicated administrative console for platform operations. It is a TypeScript/React Next.js App Router application, separate from the learner and manager web clients, and it depends on shared `@aura/core`, `@aura/ui`, and `@aura/types` packages.

The codebase organizes admin-only pages under an `(admin)` route group and includes operational areas for dashboard and analytics, users and student profiles, managers, subscriptions, course and test content, simulation configuration, live sessions, moderation, review requests, posts, messaging, files, marketplace, notifications, settings, and a VAPI control panel.

This description reflects routes, components, and declared dependencies in source. It does not imply every admin operation is enabled in production or that UI controls replace backend authorization.

## Architecture

```mermaid
flowchart LR
  Admin[Administrator] --> App[Next.js App Router]
  App --> Routes[Admin route group / layouts]
  Routes --> Modules[Users, content, sessions, analytics, moderation, settings]
  Modules --> Hooks[Auth, dashboard, file, messaging and analytics hooks]
  Hooks --> Shared[Shared @aura/core / @aura/ui / @aura/types]
  Hooks --> API[Backend API]
  API --> DB[(PostgreSQL via Prisma)]
  Modules --> Providers[Realtime, AI and RTC clients where configured]
```

The component tree separates route pages from shared layouts, feature components, dashboard/user modules, and UI primitives. The root layout and auth contexts provide cross-cutting application state. Dashboard and user hooks/services encapsulate data access from presentation components.

## Stack

| Area | Source-backed technologies |
|---|---|
| Web framework | Next.js 16, App Router |
| Language/runtime | TypeScript, React 19 |
| UI/styling | Tailwind CSS, Radix UI primitives, shared `@aura/ui` |
| Shared packages | `@aura/core`, `@aura/types` |
| Forms/validation | React Hook Form, Zod |
| Data access | Axios, SWR, shared API client/services |
| Auth | Auth context/hooks, Firebase client integration, token/role helpers |
| Analytics | Chart.js, Recharts and associated React components |
| Realtime/session | Socket.IO, Pusher and Agora dependencies are present |

A dependency listed in `package.json` is not proof every feature uses it at runtime.

## Project structure

```text
src/
├── app/(admin)/        # Role-scoped admin routes
├── components/
│   ├── layouts/        # Admin layout, header and sidebar
│   ├── modules/        # Dashboard and user management components
│   ├── views/          # Dashboard/user views
│   ├── features/       # Reusable AI, auth, files, messaging and session features
│   └── ui/             # Presentation primitives
├── contexts/           # Authentication and study-session contexts
├── hooks/              # Auth, dashboard, users, messaging, uploads and realtime
├── lib/                # API client and feature services
└── types/              # Admin dashboard and user types
```

A number of scripts and architecture notes are also present. The root README describes their intended use, but generated reports should be treated as historical unless verified against current code.

## Data flow and privileges

The browser requests operational data through the client API layer. The backend applies authentication, role checks and domain rules before reading or mutating persisted data. Admin pages include broad management surfaces, so server-side role authorization and auditability are especially important.

```mermaid
sequenceDiagram
  actor Admin
  participant Console as Admin frontend
  participant Client as Hook / API service
  participant Backend as Backend API
  participant DB as PostgreSQL
  Admin->>Console: Select administrative workflow
  Console->>Client: Load dashboard or resource view
  Client->>Backend: Authenticated request
  Backend->>Backend: Validate identity, role and input
  Backend->>DB: Read permitted data
  DB-->>Backend: Records / aggregates
  Backend-->>Console: Response
  Admin->>Console: Submit a management action
  Console->>Client: Send update request
  Client->>Backend: Authenticated mutation
  Backend->>Backend: Enforce authorization and business constraints
  Backend->>DB: Persist change / audit data where implemented
  Backend-->>Console: Result
```

The backend schema includes roles, users, subscriptions, content, sessions, payments, moderation reports, and audit-related records. The actual authorization and audit behavior must be confirmed in the corresponding server routes/services.

## Local development

### From the parent workspace

```bash
git clone --recurse-submodules https://github.com/auratcftef-droid/aura-platform.git
cd aura-platform
npm install
npm run admin:dev
```

The root workspace assigns the admin app port `3001`. The standalone manifest includes:

```bash
npm run dev
npm run lint
npm run build
npm start
```

Use a compatible Node.js/npm environment, initialize shared workspace packages, and configure the backend URL and required integration variables in untracked local configuration. Never include API keys, service credentials, or user data in this README or commits.

## Deployment, testing and known boundaries

The repository contains Vercel configuration and an install helper. They indicate a deployment target/configuration path, not deployment health. The package manifest defines lint/build/start tasks; no test pass rate or coverage is claimed. Verify admin authentication, least-privilege role behavior, destructive operation safeguards, upload handling, provider webhook boundaries, and audit trails in a controlled environment before release.

## Related repositories

- [AURA platform superproject](https://github.com/auratcftef-droid/aura-platform)
- [Student frontend](https://github.com/auratcftef-droid/auratcf_student_frontend)
- [Manager frontend](https://github.com/auratcftef-droid/auratcf_manager_frontend)
- [Backend API](https://github.com/auratcftef-droid/auratcftef_backend)
