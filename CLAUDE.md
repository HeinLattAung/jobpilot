# CLAUDE.md — JobPilot
This file guides Claude Code when working in this repository. **Read `docs/SPEC.md` before starting any work** — it is the full product + technical spec. Build it milestone by milestone (SPEC §13) and stop after each milestone so the owner can review.

## Project in one line
JobPilot: an AI job application tracker. Paste a job description → AI scores the resume against it (match score, matched/missing skills, tips) and writes a cover letter; a Kanban board tracks applications. Portfolio project for a full stack developer job search.

## Hard rules
- **Everything must run on free tiers** (Vercel Hobby, Render free, Neon free, Upstash free, Gemini/Groq free). Never add a paid service or anything that needs a credit card.
- **Package manager: pnpm** (workspaces). Do not use npm or yarn.
- **TypeScript strict mode** everywhere. No `any` unless commented why.
- **Never commit secrets.** All keys go in `.env` files (git-ignored); keep `.env.example` up to date with every variable.
- **Git commits:** author is the repo owner only. **Do not add `Co-Authored-By: Claude` or any AI attribution line** to commits or PR descriptions. Use Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).
- Only commit or push when the owner asks.
- **AI output must never invent experience.** Prompts must tell the model to use only facts from the resume (see SPEC §8).
- Never call the AI provider from the browser. Only the API calls it.

## Repository layout
```
apps/web      Next.js 15 (App Router) frontend  → Vercel
apps/api      NestJS backend (hexagonal)        → Render
packages/shared  shared Zod schemas + TS types (used by web and api)
docs/SPEC.md  full spec
```

## Commands (root)
```bash
pnpm install
pnpm dev            # runs web + api in parallel
pnpm dev:web
pnpm dev:api
pnpm build
pnpm lint
pnpm test
pnpm db:migrate     # prisma migrate dev (apps/api)
pnpm db:seed        # seed demo user + sample jobs
```

## Backend architecture (NestJS) — follow strictly
Controller → Use Case → Repository/Port interface → Infrastructure adapter.

```
apps/api/src/
├── core/
│   ├── domain/          # entities, repository interfaces, ports (no Nest/Prisma imports)
│   ├── application/     # <feature>/use-cases/*.use-case.ts + <feature>/dtos/*.dto.ts
│   └── infrastructure/  # prisma repositories, ai adapters, queue processors, pdf parser
├── presentation/        # controllers only (thin)
└── common/              # guards, interceptors, filters, decorators, config
```

- Each use case = one class with one `execute()` method.
- Inject interfaces by string token, e.g. `{ provide: 'IJobRepository', useClass: PrismaJobRepository }`, `{ provide: 'IAiAnalyzer', useClass: GeminiAnalyzerAdapter }`.
- Throw typed exceptions from use cases (NotFound, Forbidden, BadRequest) — never return error objects.
- All responses are wrapped by a `ResponseInterceptor` into `{ success: true, message, data }`; errors by an exception filter into `{ success: false, code, message }`.
- Every query that reads a job/resume must filter by the current `userId` (no cross-user access).

## Frontend conventions (Next.js)
- App Router, server components by default; client components only where needed (forms, board, polling).
- Data fetching with TanStack Query through `lib/api-client.ts` (adds JWT, handles 401 → refresh).
- UI: Tailwind + shadcn/ui; icons lucide-react; forms React Hook Form + Zod (schemas from `packages/shared`).
- Must work at 375px width and in dark mode.

## Testing
- API: Jest unit tests for every use case (use fake repositories + fake `IAiAnalyzer`; **tests never call the real AI API**), Supertest e2e for auth + jobs.
- Web: Vitest + React Testing Library for key components.
- `pnpm lint && pnpm test && pnpm build` must pass before a milestone is called done.
