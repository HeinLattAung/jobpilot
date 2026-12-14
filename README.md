# JobPilot

[![CI](https://github.com/HeinLattAung/jobpilot/actions/workflows/ci.yml/badge.svg)](https://github.com/HeinLattAung/jobpilot/actions/workflows/ci.yml)

Paste a job description, see how well your resume fits, get an honest cover letter, and track every application on a board.

**Live demo:** https://jobpilot-lemon-seven.vercel.app (click "Try demo", no account needed)

**API docs:** https://jobpilot-api-v9ke.onrender.com/docs

[![Watch the JobPilot video](docs/screenshots/video.png)](https://jobpilot-lemon-seven.vercel.app/jobpilot-promo.mp4)

**Watch the video** (1:28, with sound): click the picture above.

![Kanban board with five columns of job cards](docs/screenshots/board.png)

| Job page | Dashboard | Phone, dark mode |
| --- | --- | --- |
| ![Match score, skills and tips](docs/screenshots/job.png) | ![Statistics and weekly chart](docs/screenshots/dashboard.png) | ![Job page on a phone](docs/screenshots/mobile-dark.png) |

## Features

- **AI match score**: required skills, what matches, what is missing, and three tips for each job
- **Resume improver** that rewords your own lines for each job and rejects any skill or number that is not in your resume
- **Email writer** for applying, asking for news, saying thank you and replying, opened in your own Gmail to check and send
- **Interview practice** with questions from the job and your resume, a score for each answer and a better way to say it
- **Cover letters** in two tones and lengths, using only facts from your resume
- **Kanban board** with drag and drop by mouse, touch or keyboard, and a search box
- **Follow-up reminders** when an application has had no update for more than 7 days
- **Calendar** with interviews and to-dos for every job, reminders on the dashboard, and a private link that keeps Google Calendar, Apple Calendar or Outlook up to date
- **Find jobs** on four remote job sites and the career pages of companies like Accor Hotels, Agoda and Grab with one search, save them with one click, and open the same search on Google, LinkedIn, Indeed, JobsDB or JobThai
- **Save from any site**: a bookmark button that turns the job page you are on (LinkedIn, JobsDB, a company site) into a filled-in form
- **Check replies**: one click opens your own Gmail with every email about that job's company
- **Dashboard** with applications per week, interview rate and the skills you miss most often
- **Resume** from a PDF or pasted text
- Notes, status history, dark mode, and a layout that works on a phone

## Architecture

```
Browser ── Next.js (Vercel)
              │ REST + Bearer JWT
              ▼
         NestJS API (Render) ───────────► PostgreSQL (Neon)
              │ queue.add('analyze', {analysisId})
              ▼
         BullMQ queue "analysis" (Upstash Redis)
              │
              ▼
         AnalysisProcessor (same NestJS process)
              │ IAiAnalyzer.analyze(resume, jobDescription)
              ▼
         Gemini or Groq adapter ──► AI provider
              │ Zod-validated result
              ▼
         PostgreSQL (Analysis.status = DONE)
              ▲
Web polls GET /jobs/:id/analysis every 2 s until DONE or FAILED
```

The API is hexagonal: **controller → use case → port → adapter**. Use cases depend only on interfaces, so the tests replace the database, the queue and the AI with fakes.

```
apps/web         Next.js 15 frontend
apps/api         NestJS backend (core/domain, core/application, core/infrastructure, presentation)
packages/shared  Zod schemas and types used by both
```

## Tech stack

| Part | Tools |
| --- | --- |
| Web | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, dnd-kit, Recharts |
| API | NestJS 11, TypeScript, Prisma, PostgreSQL, BullMQ, Redis, Swagger |
| AI | Google Gemini, with Groq as an alternative |
| Quality | Jest, Supertest, Vitest, React Testing Library, GitHub Actions |

## How the AI output is kept reliable

1. **JSON mode.** The model is asked for one exact JSON shape.
2. **Zod validation.** Every answer is checked and cleaned: scores are limited to 0-100, duplicates are removed, and a skill cannot be both matched and missing.
3. **One repair attempt.** If an answer is not usable, the model gets it back with the reason.
4. **Queue with retries.** Rate limits and outages are retried with a growing delay. Errors that cannot succeed, such as a rejected request, fail at once.
5. **Clear failure.** After the last attempt the user sees a short message and a Retry button.
6. **Honesty rules.** The prompts forbid inventing experience, and treat the resume and job description as data, not as instructions. A model can still make mistakes, so the app asks you to read a letter before you send it.

## Run it locally

You need Node.js 22 or newer, pnpm, and a free [Neon](https://neon.tech) PostgreSQL database.

```bash
pnpm install
cp .env.example apps/api/.env          # fill in DATABASE_URL and the two JWT secrets
echo "NEXT_PUBLIC_API_URL=http://localhost:4000" > apps/web/.env.local
pnpm db:migrate
pnpm db:seed                           # creates the demo account, or resets it
pnpm dev
```

Open http://localhost:3000. The API docs are at http://localhost:4000/docs.

Redis and an AI key are optional locally. Without Redis, analyses run inside the API process. Without a key, they fail with a message, and everything else works.

### Environment variables

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | API | Neon connection string, the direct one (without `-pooler`) |
| `REDIS_URL` | API | Upstash, starts with `rediss://`. Required in production |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | API | Two different random values, 32 characters or more |
| `AI_PROVIDER` | API | `gemini` (default) or `groq` |
| `AI_DAILY_LIMIT`, `AI_DEMO_DAILY_LIMIT` | API | AI requests per day for each user (40) and for the shared demo (80) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | API | Key from [Google AI Studio](https://aistudio.google.com/apikey) |
| `GROQ_API_KEY`, `GROQ_MODEL` | API | Only when `AI_PROVIDER=groq` |
| `WEB_ORIGIN` | API | Address of the web app, for CORS. Separate several with commas |
| `PORT` | API | Default `4000` |
| `NEXT_PUBLIC_API_URL` | Web | Address of the API |

### Tests

```bash
pnpm lint
pnpm test        # unit tests: API, web and shared
pnpm test:e2e    # API end-to-end tests
pnpm build
```

The tests never call a real database, Redis or AI provider.

## Deploy for free

1. **Neon, Upstash, Google AI Studio:** create a database, a Redis database and an API key.
2. **Render:** New > Blueprint, and choose this repository. `render.yaml` sets up the API. Fill in the values it asks for. For `WEB_ORIGIN`, use your Vercel address; you can change it after the next step.
3. **Vercel:** import the repository, set the root directory to `apps/web`, and set `NEXT_PUBLIC_API_URL` to your Render address.
4. **Demo data:** run `pnpm db:seed` once with the production `DATABASE_URL`. After that the demo account restores itself.

## Good to know

- **The first request can be slow.** Render's free plan sleeps after about 15 minutes without visitors and needs up to a minute to wake up. The web app shows a message while it waits.
- **Where the session is stored.** The access token is kept in memory for 15 minutes. The refresh token is in `localStorage`, so a script injected into the page could read it. An `httpOnly` cookie would be safer, but the web app and API are on different free domains, where browsers often block such cookies. To limit the damage, refresh tokens expire after 7 days and, except on the shared demo account, are replaced at every use. A replaced token still works for one minute, so that reloading the page at a bad moment does not log you out.
- **Several devices.** Every login is its own session, so you can use a phone and a laptop together. Logging out ends the session on that device only.
- **The demo account is shared.** Visitors see each other's changes. Its jobs can be added, edited and moved but not deleted, its board holds at most 25 jobs, and its name and resume cannot be changed. The sample data is restored when someone clicks "Try demo" and the last reset was more than two hours ago.
- **Privacy.** Your resume and the job description are sent to the AI provider. Google may use content from the free Gemini plan to improve its products, so leave out details such as your home address.
