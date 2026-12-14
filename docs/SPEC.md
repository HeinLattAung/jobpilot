# JobPilot — Full Product & Technical Spec

> Build brief for Claude Code. Build in the milestone order in §13. After each milestone: run lint/test/build, summarize what was done, and stop for review.

---

## 1. Product

**Problem:** When applying to many jobs, it is hard to (a) know how well your resume fits each job, (b) write a tailored cover letter quickly, and (c) keep track of where each application is.

**Solution:** JobPilot lets a user save jobs, get an AI fit analysis for each one against their resume, generate an honest cover letter, and move applications across a Kanban board.

**Target user:** a developer actively job hunting (the owner is the first user).

**Portfolio goals (what recruiters should notice):**
- Full stack TypeScript (Next.js + NestJS)
- Clean / hexagonal backend architecture
- A real LLM feature with reliable structured output (JSON mode + Zod + retries)
- Background job queue (BullMQ)
- Tests + CI + live demo, all on free hosting

---

## 2. User Stories & Acceptance Criteria

### US-1 Register / Login
- As a user I can register with name, email, password (min 8 chars) and log in.
- **AC:** duplicate email → 409 `EMAIL_TAKEN`; wrong password → 401 `INVALID_CREDENTIALS`; on success I land on `/board`. Session survives a page refresh (refresh token).

### US-2 Resume
- I can upload a PDF (≤ 2 MB) or paste text. The newest becomes my active resume; older ones are kept but inactive.
- **AC:** non-PDF or > 2 MB → 400 with a clear message; extracted text shorter than 200 chars → 400 `RESUME_TOO_SHORT` ("Could not read enough text — try pasting it"). Resume page shows the extracted text (read-only) and upload date.

### US-3 Add job
- I can add a job: company*, title*, description* (min 100 chars), url, location, salary, status (default SAVED).
- **AC:** after save I'm redirected to `/jobs/:id`; analysis starts automatically if I have an active resume. If I have no resume, the job page shows "Upload your resume to get an AI match score" with a link.

### US-4 AI analysis
- On the job page I see the analysis: match score ring, matched skills, missing skills, required/nice-to-have skills, 3 tips.
- **AC:** while PENDING/PROCESSING a skeleton shows "Analyzing…"; page polls every 2 s and stops on DONE/FAILED. FAILED shows the error + "Retry" button. "Re-analyze" button exists on DONE (e.g. after a new resume).

### US-5 Kanban board
- Columns: Saved, Applied, Interview, Offer, Rejected (with counts). I can drag cards between columns and reorder within a column.
- **AC:** order persists after refresh; moving to APPLIED sets `appliedAt` if empty; every status change creates a history row. Optimistic UI with rollback + toast on error. Search box filters cards by company/title.

### US-6 Cover letter
- On the job page "Cover letter" tab: pick tone (Formal / Friendly) and length (Short ≈150 words / Medium ≈250 words) → Generate.
- **AC:** result is editable and has a Copy button; regenerating replaces it; it is saved on the analysis. Generated synchronously (one call, ≤ 30 s timeout) with a loading state.

### US-7 Dashboard
- Stat cards: Total jobs, Applied this week, Interviews, Interview rate (= jobs that reached INTERVIEW or OFFER ÷ jobs applied).
- Bar chart: applications per week (last 8 weeks, by `appliedAt`).
- "Top 5 missing skills": most frequent `missingSkills` across my DONE analyses.
- **AC:** empty state when no jobs.

### US-8 Follow-up reminder
- A card in APPLIED with `appliedAt` older than 7 days shows an amber dot + tooltip "No update for N days — follow up?".

### US-9 Notes & history
- Job page has a Notes tab (autosave on blur) and a History tab (status changes with dates).

### US-10 Demo account
- Seeded demo user with a sample resume and 8 jobs across all columns, all with DONE analyses (pre-filled, no AI calls needed). Login page has "Try demo" button.

---

### US-11 Interview practice (v2)
- On the job page "Interview" tab: the AI writes 8 questions from the job and the active resume (experience, technical, skills to learn).
- The user types an answer (20-3000 characters) and gets a score from 1 to 10, what works, what to change, and a better version that uses only facts from the resume or the answer. Missing facts become [placeholders].
- Every attempt is saved. "New questions" replaces the questions and their answers, after a confirmation.

### US-12 Daily AI limit (v2)
- Each user has a number of AI requests per day (UTC), because everyone shares one free AI plan. Demo visitors share one limit.
- Analyses, cover letters, interview questions and answer feedback each count as one. Failed requests do not count.
- At the limit, jobs can still be added; they are saved without an analysis.

### US-13 Resume improver (v2)
- On the job page "Resume" tab: the AI picks the lines of the active resume where better wording helps most, and shows before, after and why.
- The API drops a suggestion that does not quote the resume, or that has a name or number the resume does not have. [Placeholders] mark facts only the user knows.
- The user ticks the lines that are true and copies the whole resume with those lines replaced, or copies single lines. The saved resume is never changed.
- Suggestions are saved per job and marked as outdated after a new resume is saved.

### US-14 Calendar and plans (v2.1)
- On the job page "Plan" tab: the user adds to-dos (the date is optional) and interviews (date and time), checks them off and deletes them.
- The Calendar page shows the plans of all jobs in a month, and a list of what comes next. A day can be chosen to see it or add to it.
- "What to do next" on the dashboard shows interviews in the next 7 days, and to-dos that are late or due by tomorrow.
- A plan can be opened in Google Calendar or downloaded as an .ics file. No AI and no outside service is used.
- **Automatic calendar:** a private link (`/calendar/<secret>.ics`) that Google Calendar, Apple Calendar and Outlook follow, so every date with its changes appears there by itself. It can be renewed or turned off, and the demo account cannot turn it on. Google decides how often it looks, usually once or twice a day.
- A to-do is stored at midnight UTC and means a whole day in every time zone; an interview is an exact moment.

### US-15 Find jobs (v2.1)
- One search asks Himalayas, Jobicy, Arbeitnow and Remotive at the same time, by words and country. Their free APIs need no key and allow showing their jobs when the source is named and linked. Remotive is asked at most four times a day.
- It also reads the openings that companies such as Accor Hotels, Agoda and Grab publish through SmartRecruiters, Greenhouse and Lever. Those include jobs on site. Each links to the company's own page.
- Jobs with more than half of the searched words in the title or the company name come first. The others are shown apart under "May not fit".
- A result shows its source, place, salary if known, date and full text. "Save" puts it on the board, which starts the analysis as in US-3.
- Links open the same search on Google, LinkedIn, Indeed and JobsDB or Jobstreet, and on local sites such as JobThai. These sites do not let other apps show their jobs, so nothing is copied from them.
- **AC:** answers are kept for an hour; one site that is down is named and does not stop the others; all down gives 503 `JOB_SEARCH_UNAVAILABLE`. Nothing about the user is sent to the sites, only the search.

### US-16 Check replies (v2.1)
- The page of a job that is not just saved has a "Check replies in Gmail" button. It opens the user's own Gmail with a search for emails that name the company since the application date, spam included.
- It is only a link: JobPilot has no access to the mailbox and needs no approval from Google.

### US-17 Save from any site (v2.2)
- On a computer, the Add job page has a "Save to JobPilot" button to drag to the bookmarks bar. On any job page the user selects the text and clicks the bookmark, and the Add job form opens with the text, link, title and, when the page shows it, company and location.
- It runs only when clicked and passes on only the address, title, main heading and selected text. They travel after the "#" of the address, so no server sees them until the user adds the job.
- **AC:** a guest logs in first and then gets the filled-in form; a job that is already on the board is pointed out; without selected text the form says what to do.

### US-18 Email writer (v2.3)
- On the job page "Email" tab: the user picks what the email is for (apply, ask for news, say thank you after an interview, reply to their email, withdraw), a tone, and can add notes. For a reply they paste the email they got. The first choice fits the job's status.
- The AI uses only facts from the resume and the notes. Missing facts become [placeholders], which are listed until they are filled in. In a reply it never accepts or promises anything that is not in the notes.
- The user edits the email, then opens it in Gmail or the mail app, or copies it. JobPilot never sends email, and neither the email nor the pasted message is saved.
- It counts for the daily AI limit. "Follow up" on the dashboard opens this tab.

## 3. Tech Stack

| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces (Turborepo optional) |
| Web | Next.js 15 App Router, React 19, TypeScript |
| UI | Tailwind CSS, shadcn/ui, lucide-react, next-themes (dark mode), sonner (toasts) |
| Data | TanStack Query v5 |
| Forms | React Hook Form + Zod (`@hookform/resolvers`) |
| Board | @dnd-kit/core + @dnd-kit/sortable |
| Charts | Recharts |
| API | NestJS 10+, TypeScript |
| DB | PostgreSQL (Neon) + Prisma |
| Queue | BullMQ via `@nestjs/bullmq` + ioredis (Upstash Redis) |
| AI | Google Gemini via `@google/genai` (primary); Groq via `groq-sdk` (fallback adapter) |
| PDF | pdf-parse |
| Auth | @nestjs/jwt + passport-jwt, bcrypt |
| Validation | class-validator / class-transformer (API DTOs), Zod (shared + AI output) |
| Security | helmet, @nestjs/throttler, CORS whitelist |
| Docs | @nestjs/swagger at `/docs` |
| Tests | Jest + Supertest (api), Vitest + React Testing Library (web) |
| CI | GitHub Actions |

Use current stable versions. Check the Gemini model name in Google AI Studio at build time (a "flash" model, e.g. `gemini-2.5-flash`) and keep it in an env var.

---

## 4. Architecture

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
              │ IAiAnalyzer.analyze(resume, jd)
              ▼
         GeminiAnalyzerAdapter ──► Gemini API
              │ Zod-validated result
              ▼
         PostgreSQL (Analysis.status = DONE)
              ▲
Web polls GET /jobs/:id/analysis every 2 s until DONE/FAILED
```

### Analysis flow (detailed)
1. `CreateJobUseCase` saves the job. If the user has an active resume → `RequestAnalysisUseCase`.
2. `RequestAnalysisUseCase` upserts `Analysis { status: PENDING, attempts: 0, error: null }` and enqueues `analyze` with `{ analysisId }`, `jobId: analysisId` (BullMQ dedupe), `attempts: 3`, `backoff: { type: 'exponential', delay: 5000 }`, `removeOnComplete: true`, `removeOnFail: 50`.
3. `AnalysisProcessor.process()` → set PROCESSING, increment attempts → load job + active resume → `IAiAnalyzer.analyze()` → save results, status DONE, `model` name.
4. On error: if attempts left, throw (BullMQ retries). On final failure (`@OnWorkerEvent('failed')` with `job.attemptsMade >= job.opts.attempts`) → status FAILED + short error message.
5. Worker `limiter: { max: 10, duration: 60_000 }` to stay inside AI free-tier rate limits.

### Free-tier notes (important)
- **Render free** sleeps after ~15 min idle; first request takes ~30–60 s. The web app should show "Waking up the server…" if `/health` takes > 3 s.
- **Upstash free** has a monthly command limit and BullMQ polls Redis while idle. Reduce idle traffic: worker options `drainDelay: 30` (seconds), `stalledInterval: 300_000`; queue `skipVersionCheck` not needed. While Render sleeps, the worker is off, so no commands are used. If the limit becomes a problem, swap to an in-DB queue (pg-boss) behind the same `IAnalysisQueue` port.
- **Neon free** auto-suspends when idle (first query may be slow) — fine.
- **Gemini free tier** is rate-limited; the limiter + retries handle 429s.

### Ports (domain interfaces)
```ts
// core/domain/ports/ai-analyzer.port.ts
export interface AnalysisResult {
  requiredSkills: string[];
  niceToHave: string[];
  matchedSkills: string[];
  missingSkills: string[];
  matchScore: number;   // 0-100
  tips: string[];       // exactly 3
}
export interface CoverLetterInput {
  resumeText: string; jobTitle: string; company: string; jobDescription: string;
  tone: 'FORMAL' | 'FRIENDLY'; length: 'SHORT' | 'MEDIUM'; applicantName: string;
}
export interface IAiAnalyzer {
  readonly modelName: string;
  analyze(resumeText: string, jobDescription: string): Promise<AnalysisResult>;
  coverLetter(input: CoverLetterInput): Promise<string>;
}

// core/domain/ports/analysis-queue.port.ts
export interface IAnalysisQueue { enqueue(analysisId: string): Promise<void>; }

// core/domain/ports/pdf-parser.port.ts
export interface IPdfParser { extractText(buffer: Buffer): Promise<string>; }
```

---

## 5. Folder Structure

```
jobpilot/
├── package.json                 # root scripts, "packageManager": "pnpm@..."
├── pnpm-workspace.yaml          # apps/*, packages/*
├── .env.example
├── .github/workflows/ci.yml
├── docs/SPEC.md
├── apps/
│   ├── web/
│   │   ├── app/
│   │   │   ├── layout.tsx                 # ThemeProvider, QueryProvider, Toaster
│   │   │   ├── page.tsx                   # landing → redirect /board if logged in
│   │   │   ├── (auth)/login/page.tsx
│   │   │   ├── (auth)/register/page.tsx
│   │   │   └── (app)/
│   │   │       ├── layout.tsx             # auth guard + Sidebar + Topbar / mobile tab bar
│   │   │       ├── board/page.tsx
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── jobs/new/page.tsx
│   │   │       ├── jobs/[id]/page.tsx
│   │   │       ├── resume/page.tsx
│   │   │       └── settings/page.tsx      # profile name, delete account
│   │   ├── components/
│   │   │   ├── ui/                        # shadcn
│   │   │   ├── layout/ Sidebar.tsx Topbar.tsx MobileTabBar.tsx
│   │   │   ├── board/ KanbanBoard.tsx KanbanColumn.tsx JobCard.tsx
│   │   │   ├── job/ JobForm.tsx JobHeader.tsx NotesTab.tsx HistoryTab.tsx
│   │   │   ├── analysis/ AnalysisPanel.tsx MatchScoreRing.tsx SkillChips.tsx TipsList.tsx AnalysisSkeleton.tsx
│   │   │   ├── cover-letter/ CoverLetterTab.tsx
│   │   │   ├── dashboard/ StatCard.tsx WeeklyChart.tsx TopMissingSkills.tsx
│   │   │   └── common/ EmptyState.tsx ServerWaking.tsx
│   │   ├── lib/ api-client.ts auth-store.ts query-keys.ts utils.ts
│   │   ├── hooks/ useJobs.ts useJob.ts useAnalysis.ts useMoveJob.ts useStats.ts
│   │   └── __tests__/
│   └── api/
│       ├── prisma/ schema.prisma seed.ts
│       ├── test/ auth.e2e-spec.ts jobs.e2e-spec.ts
│       └── src/
│           ├── main.ts                    # helmet, CORS, ValidationPipe, Swagger, global prefix none
│           ├── app.module.ts
│           ├── core/
│           │   ├── domain/
│           │   │   ├── entities/ user.ts job.ts analysis.ts resume.ts
│           │   │   ├── enums/ job-status.ts analysis-status.ts
│           │   │   ├── repositories/ user.repository.ts job.repository.ts analysis.repository.ts resume.repository.ts status-change.repository.ts
│           │   │   └── ports/ ai-analyzer.port.ts analysis-queue.port.ts pdf-parser.port.ts
│           │   ├── application/
│           │   │   ├── auth/ use-cases/{register,login,refresh,get-me}.use-case.ts  dtos/
│           │   │   ├── resume/ use-cases/{upload-resume,paste-resume,get-active-resume}.use-case.ts
│           │   │   ├── job/ use-cases/{create-job,list-jobs,get-job,update-job,move-job,delete-job}.use-case.ts
│           │   │   ├── analysis/ use-cases/{request-analysis,get-analysis,retry-analysis,generate-cover-letter}.use-case.ts
│           │   │   └── stats/ use-cases/get-stats.use-case.ts
│           │   └── infrastructure/
│           │       ├── prisma/ prisma.service.ts prisma.module.ts
│           │       ├── repositories/ prisma-*.repository.ts
│           │       ├── ai/ gemini-analyzer.adapter.ts groq-analyzer.adapter.ts prompts.ts analysis.schema.ts
│           │       ├── queue/ bullmq-analysis-queue.adapter.ts analysis.processor.ts queue.module.ts
│           │       ├── pdf/ pdf-parse.adapter.ts
│           │       └── auth/ jwt.strategy.ts
│           ├── presentation/ auth/ resume/ jobs/ analysis/ stats/ health/ (controllers)
│           └── common/ guards/jwt-auth.guard.ts decorators/auth-user.decorator.ts
│                       interceptors/response.interceptor.ts filters/http-exception.filter.ts
│                       errors/error-codes.ts config/env.validation.ts
└── packages/shared/src/
    ├── enums.ts          # JobStatus, AnalysisStatus, Tone, Length
    ├── schemas/          # zod: job.ts, auth.ts, analysis.ts, cover-letter.ts
    └── index.ts
```

---

## 6. Database (Prisma)

```prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql"; url = env("DATABASE_URL") }

enum JobStatus { SAVED APPLIED INTERVIEW OFFER REJECTED }
enum AnalysisStatus { PENDING PROCESSING DONE FAILED }
enum Tone { FORMAL FRIENDLY }
enum Length { SHORT MEDIUM }

model User {
  id               String   @id @default(cuid())
  email            String   @unique
  passwordHash     String
  name             String
  isDemo           Boolean  @default(false)
  calendarToken    String?  @unique // secret of the private calendar link
  createdAt        DateTime @default(now())
  resumes          Resume[]
  jobs             Job[]
  sessions         Session[]
}

model Session { // one logged-in device or browser
  id                String   @id
  userId            String
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  tokenHash         String
  previousTokenHash String?  // still accepted for a minute after rotatedAt
  rotatedAt         DateTime

  @@index([userId])
}

model Resume {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  fileName  String?
  text      String
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  @@index([userId, isActive])
}

model Job {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  company     String
  title       String
  url         String?
  location    String?
  salary      String?
  description String
  status      JobStatus @default(SAVED)
  position    Float     @default(0)   // fractional ordering inside a column
  notes       String?
  appliedAt   DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  analysis    Analysis?
  history     StatusChange[]
  @@index([userId, status, position])
}

model Analysis {
  id                String         @id @default(cuid())
  jobId             String         @unique
  job               Job            @relation(fields: [jobId], references: [id], onDelete: Cascade)
  status            AnalysisStatus @default(PENDING)
  matchScore        Int?
  requiredSkills    String[]
  niceToHave        String[]
  matchedSkills     String[]
  missingSkills     String[]
  tips              String[]
  coverLetter       String?
  coverLetterTone   Tone?
  coverLetterLength Length?
  model             String?
  error             String?
  attempts          Int            @default(0)
  createdAt         DateTime       @default(now())
  updatedAt         DateTime       @updatedAt
}

model StatusChange {
  id        String     @id @default(cuid())
  jobId     String
  job       Job        @relation(fields: [jobId], references: [id], onDelete: Cascade)
  from      JobStatus?
  to        JobStatus
  changedAt DateTime   @default(now())
  @@index([jobId])
}
```

**Board ordering:** `position` is a Float. Moving a card between neighbours A and B → `position = (A.position + B.position) / 2`; to the top → `first.position - 1`; to the bottom → `last.position + 1`; empty column → `0`. The client sends `{ status, beforeId?, afterId? }` and the API computes the position (in a transaction with the status change + history row).

---

**v2 tables:** `InterviewQuestion` (job, position, kind, text), `InterviewAnswer` (question, text, score, strength, improve, example) `AiUsage` (user, day, count) `ResumeReview` (job, resume, suggestions) and `Task` (job, kind, title, dueAt, done). See `schema.prisma`.

## 7. API

Base URL from env. JWT access token in `Authorization: Bearer`. All success responses: `{ success: true, message, data }`. Errors: `{ success: false, code, message }`.

| Method | Path | Body / Query | Notes |
|---|---|---|---|
| GET | /health | – | `{ ok: true }` (no DB) — used to wake Render |
| POST | /auth/register | `{ name, email, password }` | returns `{ user, accessToken, refreshToken }` |
| POST | /auth/login | `{ email, password }` | same |
| POST | /auth/demo | – | logs into the demo user |
| POST | /auth/refresh | `{ refreshToken }` | rotates refresh token |
| POST | /auth/logout | – | ends the session of this device |
| GET | /auth/me | – | user |
| POST | /resumes/upload | multipart `file` (PDF ≤ 2 MB) | becomes active |
| POST | /resumes/text | `{ text }` | becomes active |
| GET | /resumes/active | – | 404 `NO_ACTIVE_RESUME` if none |
| POST | /jobs | job fields | creates job (+ queues analysis) |
| GET | /jobs | `?q=&status=` | list with `analysis.matchScore/status` (board) |
| GET | /jobs/:id | – | job + analysis + history |
| PATCH | /jobs/:id | partial job fields / notes | |
| PATCH | /jobs/:id/move | `{ status, beforeId?, afterId? }` | reorder + history |
| DELETE | /jobs/:id | – | |
| GET | /jobs/:id/analysis | – | `{ status, ...results, error }` |
| POST | /jobs/:id/analysis | – | (re)request analysis; 400 `NO_ACTIVE_RESUME` |
| POST | /jobs/:id/cover-letter | `{ tone, length }` | returns `{ coverLetter }`; throttled 5/min |
| GET | /stats | – | dashboard data |

**Token lifetimes:** access 15 min, refresh 7 days (stored hashed with bcrypt on the user; rotated on every refresh). Web stores tokens in memory + refresh token in `localStorage` (acceptable for a portfolio; note the trade-off in README).

**Error codes** (`common/errors/error-codes.ts`): `EMAIL_TAKEN`, `INVALID_CREDENTIALS`, `UNAUTHORIZED`, `JOB_NOT_FOUND`, `NO_ACTIVE_RESUME`, `RESUME_TOO_SHORT`, `INVALID_FILE`, `ANALYSIS_NOT_FOUND`, `AI_UNAVAILABLE`, `RATE_LIMITED`, `VALIDATION_ERROR`.

**v2 endpoints**
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | /jobs/:id/email | `{ kind, tone, notes, received? }` | returns `{ subject, body }`, not saved; `received` is required for `REPLY`; throttled 5/min |
| GET | /jobs/:id/interview | | questions with all answers, newest first |
| POST | /jobs/:id/interview | | writes new questions, replaces the old ones; throttled 5/min |
| POST | /jobs/:id/interview/:questionId/answers | `{ answer }` | returns the updated question; throttled 10/min |
| GET | /jobs/:id/resume-review | | suggestions, or `null` before the first time |
| POST | /jobs/:id/resume-review | | writes new suggestions, replaces the old ones; throttled 5/min |
| GET | /tasks | | to-dos and interviews of all jobs, by date |
| POST | /jobs/:id/tasks | `{ kind, title, dueAt }` | at most 50 per job; an interview needs `dueAt` |
| PATCH | /tasks/:id | `{ title?, dueAt?, done? }` | |
| DELETE | /tasks/:id | | |
| GET | /calendar-feed | | `{ path }`, null while turned off |
| POST, DELETE | /calendar-feed | | make a new private link, or turn it off; not for the demo |
| GET | /calendar/:secret.ics | | public, a calendar file instead of JSON |
| GET | /job-search | `?q=&country=` | open jobs from the job sites; 15 per minute |
| GET | /ai-usage | | `{ used, limit }` for today; over the limit, AI endpoints return 429 `AI_LIMIT_REACHED` |

**Throttling:** global 100 req/min per IP; `/auth/register`, `/auth/login` and `/auth/demo` 10/min; `/cover-letter` and `POST /analysis` 5/min.

**Demo user protection:** demo user cannot change password/delete account; a nightly reset is optional (skip for MVP).

---

## 8. AI Design

### Analysis prompt (`prompts.ts`)
```
You are an experienced technical recruiter.
Compare the RESUME with the JOB DESCRIPTION and return ONLY JSON with this exact shape:
{
  "requiredSkills": string[],   // max 12, short canonical names: "React", "PostgreSQL", "AWS Lambda"
  "niceToHave": string[],       // max 8
  "matchedSkills": string[],    // required or nice-to-have skills clearly shown in the resume
  "missingSkills": string[],    // required skills NOT shown in the resume
  "matchScore": number,         // integer 0-100, mostly based on required skills and seniority fit
  "tips": string[]              // exactly 3, each under 25 words, specific to this job
}
Rules:
- Count a skill as matched only if the resume shows it. Never assume.
- Tips must be honest: suggest how to present real experience or what to learn; never suggest claiming skills the resume does not show.
- Output JSON only. No markdown.

RESUME:
<<<
{resumeText}
>>>

JOB DESCRIPTION:
<<<
{jobDescription}
>>>
```

### Cover letter prompt
```
Write a cover letter for {applicantName} applying to "{jobTitle}" at {company}.
Tone: {tone}. Length: about {150|250} words. Plain text, no placeholders like [Company].
STRICT RULES:
- Use ONLY facts from the RESUME. Never invent employers, years, degrees, metrics or skills.
- If the job needs a skill the resume does not show, do not claim it; you may say the applicant is keen to learn it.
- End with a short call to action.
RESUME: <<<{resumeText}>>>
JOB DESCRIPTION: <<<{jobDescription}>>>
```

### Gemini adapter (sketch)
```ts
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class GeminiAnalyzerAdapter implements IAiAnalyzer {
  private ai = new GoogleGenAI({ apiKey: this.config.getOrThrow('GEMINI_API_KEY') });
  readonly modelName = this.config.get('GEMINI_MODEL') ?? 'gemini-2.5-flash';
  constructor(private readonly config: ConfigService) {}

  async analyze(resumeText: string, jd: string): Promise<AnalysisResult> {
    const prompt = buildAnalysisPrompt(trim(resumeText, 6000), trim(jd, 8000));
    const res = await this.ai.models.generateContent({
      model: this.modelName,
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.2 },
    });
    return parseAnalysis(res.text);   // Zod; on failure retry ONCE with a "fix your JSON" message, then throw AiOutputError
  }
}
```
- `analysis.schema.ts` (Zod): arrays of trimmed non-empty strings (dedupe, cap lengths), `matchScore` coerced to int and clamped 0–100, `tips` length exactly 3 (slice/pad not allowed → invalid → retry).
- Normalize: `matchedSkills` and `missingSkills` must not overlap (remove overlaps from missing).
- Map provider errors: 429 → `RATE_LIMITED` (retryable), 5xx/timeout → retryable, 400/safety → non-retryable FAILED.
- `AI_PROVIDER=gemini|groq` env chooses the adapter in `AiModule`.

---

## 9. UI / UX Design

**Feel:** clean modern SaaS (Linear/Notion-like), calm, lots of white space.

**Design tokens (Tailwind CSS variables, shadcn theme):**
| Token | Light | Dark |
|---|---|---|
| background | #F5F4F9 | #000000 |
| card | #FFFFFF | #14131B |
| border | #E0DDEA | #2A2834 |
| primary | #5215EB | #A897FF |
| brand (behind white text) | #5A1CFF | #5A1CFF |
| success | #12804C | #5FE3A6 |
| warning | #C97A06 | #FFB55C |
| danger | #C5283D | #FF7D8A |
| text | #14111F | #F6F5FB |
| muted text | #5F5B70 | #A5A2B5 |
| frame (sidebar, visitor pages) | #000000 | #000000 |

Font: Host Grotesk. Radius: 16px panels, 12px cards, 8px inputs/buttons. Spacing on an 8px grid. Shadows: subtle (`shadow-sm`), stronger on drag.

**Score colors:** ≥ 75 success, 50–74 warning, < 50 danger. Same mapping for badge and ring.

**Version 2 look (replaces the sketches below where they differ):** a black sidebar holds search (⌘K, jobs and pages), navigation and the account menu; phones get a top bar and the bottom tab bar. The match score is a cockpit-style gauge. A job's status is a route (Saved → Applied → Interview → Offer) that you click to move it, with a separate "Mark as rejected". The board filters by text, strong matches and follow-ups. The dashboard starts with "What to do next".

**Version 3 look:** black pages, violet buttons, large light headlines and dark glass shapes. Dark is the default; light mode stays in the account menu. The landing, login and register pages are always dark. The shapes (flight loop, drops, paper plane, wave) are our own 3D renders in `apps/web/public/glass`, shown with `components/common/Glass.tsx`. Inside the app there is no ribbon: pages are plain, with glass letter titles (`PageHeader`) and panels from the `glass` utility. Motion stops when the visitor asks for reduced motion.

**Layout:**
```
┌───────────┬──────────────────────────────────────────────┐
│  JobPilot │  🔍 Search jobs…              ☾  (avatar)    │
│           ├──────────────────────────────────────────────┤
│ ▣ Board   │                                              │
│ ◔ Dashbrd │               page content                   │
│ ＋ Add job │                                              │
│ 📄 Resume │                                              │
│ ⚙ Settings│                                              │
└───────────┴──────────────────────────────────────────────┘
Mobile (<768px): sidebar hidden → bottom tab bar (Board, Dashboard, Add, Resume)
```

**Board:**
```
Saved (3)        Applied (5)       Interview (2)    Offer (0)   Rejected (1)
┌────────────┐  ┌────────────┐
│ (A) Acme   │  │ (B) Beta  ●│  ● = follow-up dot
│ Full Stack │  │ React Dev  │
│ Bangkok    │  │ Remote     │
│ [82%] 2d   │  │ [61%] 9d   │
└────────────┘  └────────────┘
```
- Card: initial-letter avatar (color from company name hash), title (bold), company, location, score badge (or spinner while analyzing / "–" if none), relative date. Click → job page.
- Columns scroll horizontally on mobile (snap per column).

**Job page:**
```
← Back   Full Stack Developer — Acme Co.        [Status ▾] [⋯ Edit/Delete]
Bangkok · ฿45k · link ↗
┌───────────────┐  Matched ✅  React  Next.js  PostgreSQL  NestJS
│      82%      │  Missing ⚠️  Go  Kubernetes
│  match score  │  Tips: 1) … 2) … 3) …           [Re-analyze]
└───────────────┘
[ Description | Resume | Cover letter | Interview | Notes | History ]
```

**Dashboard:** 4 stat cards row → weekly bar chart (8 weeks) → "Top missing skills — learn next" list with counts.

**States:** every list/page has loading skeletons, empty states (icon + one-line text + primary action), and error states with retry. Toasts for save/move/copy.

**Accessibility:** keyboard drag-and-drop (dnd-kit keyboard sensor), visible focus rings, color is never the only signal (badges show the number), `aria-live` for analysis status.

---

## 10. Environment Variables (`.env.example`)

```
# apps/api
DATABASE_URL=postgresql://...neon.tech/jobpilot?sslmode=require
REDIS_URL=rediss://default:...@...upstash.io:6379
JWT_ACCESS_SECRET=change-me
JWT_REFRESH_SECRET=change-me-too
AI_PROVIDER=gemini
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
AI_DAILY_LIMIT=40
AI_DEMO_DAILY_LIMIT=80
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
WEB_ORIGIN=http://localhost:3000
PORT=4000

# apps/web
NEXT_PUBLIC_API_URL=http://localhost:4000
```
Validate API env at startup with Zod (`common/config/env.validation.ts`); fail fast with a clear message.

BullMQ connection: `new IORedis(REDIS_URL, { maxRetriesPerRequest: null, enableReadyCheck: false })`.

---

## 11. Seed Data (`prisma/seed.ts`)
- Demo user: `demo@jobpilot.dev` / `demo1234`, `isDemo: true`, name "Demo User".
- A realistic sample resume text (generic full stack developer, not the owner's real resume).
- 8 jobs (fictional companies) spread over all 5 columns, realistic JDs (React/Node/NestJS/Go/AWS mixes), all with DONE analyses (hand-written results so seeding needs no AI), 2 with cover letters, `appliedAt` spread over the last 6 weeks so the chart has data, one APPLIED job 10 days old (shows the follow-up dot).

---

## 12. Quality, CI, Deploy

**Tests (minimum):**
- Use cases: register (dup email), login (bad password), create job (queues analysis only with resume), move job (position math + history + appliedAt), request analysis (no resume → error), processor (success → DONE; error → retry; final → FAILED), cover letter (passes tone/length).
- `analysis.schema` parsing: valid, missing field, score 140 → clamped, overlap removal, non-JSON.
- e2e: register → login → create job → GET job → move job.
- Web: JobCard (badge colors, follow-up dot), MatchScoreRing, JobForm validation.

**CI (`.github/workflows/ci.yml`):** on push/PR → setup pnpm + Node LTS → `pnpm install --frozen-lockfile` → `pnpm lint` → `pnpm test` → `pnpm build`. Unit tests must not need DB/Redis/AI (fakes). e2e can use a Postgres service container.

**Deploy:**
1. Neon: create project → `DATABASE_URL`.
2. Upstash: create Redis database → `REDIS_URL` (TLS `rediss://`).
3. Google AI Studio: create API key.
4. Render: Web Service, root `apps/api`, build `pnpm install && pnpm --filter api prisma migrate deploy && pnpm --filter api build`, start `node dist/main.js`, env vars, health check `/health`.
5. Vercel: import repo, root `apps/web`, `NEXT_PUBLIC_API_URL` = Render URL. Add the Vercel URL to `WEB_ORIGIN`.
6. Run seed once against production DB.

**README must include:** one-line pitch, live demo link + "Try demo" note, 3–4 screenshots/GIF, features, architecture diagram (the one in §4), tech stack, "How AI output is kept reliable" section (JSON mode + Zod + retries + queue), local setup steps, env table, tests/CI badge, free-tier notes (Render cold start).

---

## 13. Milestones (build in this order, stop after each)

| # | Milestone | Done when |
|---|---|---|
| M1 | Monorepo scaffold: pnpm workspaces, apps/web (Next.js + Tailwind + shadcn), apps/api (NestJS), packages/shared, ESLint/Prettier, root scripts, `.env.example` | `pnpm dev` runs both; `/health` returns ok |
| M2 | Prisma schema + Neon connection, Response interceptor, exception filter, error codes, env validation, Swagger | migration applied; `/docs` loads |
| M3 | Auth (register/login/refresh/logout/me/demo) + JWT guard + tests | auth e2e passes |
| M4 | Resume upload/paste + pdf-parse + tests | PDF upload returns text |
| M5 | Jobs CRUD + move (position math, history, appliedAt) + list/search + tests | all job use-case tests pass |
| M6 | AI: ports, Gemini adapter, Zod schema, prompts, BullMQ queue + processor, analysis endpoints, cover letter + tests with fake analyzer | real job gets a DONE analysis locally |
| M7 | Web: auth pages, api-client with refresh, app layout (sidebar/topbar/mobile tab bar), dark mode | can register/login/logout in UI |
| M8 | Web: Add Job form, Job page (analysis panel with polling, tabs: description/notes/history), Resume page | full add-job → analysis flow works in UI |
| M9 | Web: Kanban board with dnd-kit (optimistic move), search, follow-up dot | drag persists after refresh |
| M10 | Web: Cover letter tab, Dashboard (stats, chart, top missing skills), empty/loading/error states | all pages have the 3 states |
| M11 | Seed demo data, "Try demo" button, web tests, CI workflow | CI green |
| M12 | Deploy (Render + Vercel + Neon + Upstash), README with screenshots, final polish | live demo works with demo login |

---

## 14. Out of Scope (MVP)
Email notifications, Chrome extension, OAuth login, file storage for PDFs (only extracted text is stored), team/sharing features, payments.

## 15. Later Ideas
Chrome extension "Save this job" (LinkedIn/JobsDB), interview question generator per job, CSV export, email reminder for follow-ups, multiple resume versions per job type.
