import Link from 'next/link';
import { MatchScoreGauge } from '@/components/analysis/MatchScoreGauge';
import { SkillChips } from '@/components/analysis/SkillChips';
import { TipsList } from '@/components/analysis/TipsList';
import { DemoButton } from '@/components/auth/DemoButton';
import { RedirectIfLoggedIn } from '@/components/auth/RedirectIfLoggedIn';
import { Logo } from '@/components/common/Logo';
import { StatusIcon } from '@/components/common/StatusIcon';
import { FlightRoute } from '@/components/landing/FlightRoute';
import { Button } from '@/components/ui/button';

const STAGES = [
  {
    status: 'SAVED',
    title: 'Saved',
    text: 'Paste the job description. Seconds later you see your score, the skills you have and the ones you miss.',
  },
  {
    status: 'APPLIED',
    title: 'Applied',
    text: 'Send a cover letter written from your own resume. After a week without news, the card reminds you to follow up.',
  },
  {
    status: 'INTERVIEW',
    title: 'Interview',
    text: 'The job description, your notes and your weak spots are on one page when the call starts.',
  },
  {
    status: 'OFFER',
    title: 'Offer',
    text: 'Look back at what worked: how many applications became interviews, and which skills kept coming up.',
  },
] as const;

const ON_FRAME =
  'border-frame-muted/40 bg-transparent text-frame-foreground hover:bg-frame-raised hover:text-frame-foreground dark:bg-transparent dark:hover:bg-frame-raised';

export default function Home() {
  return (
    <>
      <RedirectIfLoggedIn />
      <div className="bg-frame text-frame-foreground relative overflow-hidden">
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-8">
          <Logo href="/" />
          <Button
            variant="ghost"
            className="hover:bg-frame-raised hover:text-frame-foreground dark:hover:bg-frame-raised"
            asChild
          >
            <Link href="/login">Log in</Link>
          </Button>
        </header>
        <FlightRoute className="absolute -bottom-6 left-0 hidden w-[62%] lg:block" />
        <main className="relative mx-auto grid max-w-6xl items-start gap-12 px-4 pt-10 pb-16 md:px-8 lg:grid-cols-[6fr_5fr] lg:pt-16 lg:pb-24">
          <div className="grid gap-6 lg:pb-56">
            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance md:text-6xl">
              See how well you fit a job before you apply
            </h1>
            <p className="text-frame-muted max-w-[34rem] text-lg text-pretty">
              Paste a job description. JobPilot compares it with your resume, shows what matches and
              what is missing, writes an honest cover letter, and tracks every application.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <DemoButton
                size="lg"
                className="bg-frame-accent text-frame hover:bg-frame-accent/85 h-12 px-6 text-base"
              />
              <Button
                size="lg"
                variant="outline"
                className={`h-12 px-6 text-base ${ON_FRAME}`}
                asChild
              >
                <Link href="/register">Create account</Link>
              </Button>
            </div>
            <p className="text-frame-muted text-sm">
              The demo has sample data and needs no account.
            </p>
          </div>
          <section
            aria-label="Example analysis"
            className="bg-card text-card-foreground grid gap-6 rounded-2xl p-6 shadow-2xl md:p-8"
          >
            <div>
              <h2 className="text-lg font-semibold">Full Stack Developer</h2>
              <p className="text-muted-foreground text-sm">Northwind Labs, Bangkok</p>
            </div>
            <MatchScoreGauge score={82} />
            <div className="grid gap-5 sm:grid-cols-[3fr_2fr]">
              <SkillChips
                title="You have"
                variant="matched"
                emptyText=""
                skills={['React', 'Next.js', 'PostgreSQL', 'NestJS']}
              />
              <SkillChips
                title="You miss"
                variant="missing"
                emptyText=""
                skills={['Go', 'Kubernetes']}
              />
            </div>
            <TipsList
              tips={[
                'Lead with the NestJS API you built, and name its users or traffic.',
                'Say you are learning Go. Do not list it as experience.',
              ]}
            />
          </section>
        </main>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
        <h2 className="max-w-xl text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">
          One place for a job, from the first look to the offer
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
          {STAGES.map(({ status, title, text }) => (
            <li key={status} className="grid content-start gap-3">
              <div className="flex items-center gap-4">
                <StatusIcon status={status} className="size-6" />
                <span className="bg-border h-px flex-1" aria-hidden />
              </div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="text-muted-foreground max-w-prose text-pretty">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-card border-y">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">
            It never invents experience for you
          </h2>
          <div className="text-muted-foreground grid gap-4 text-lg text-pretty">
            <p>
              The AI is told to use only facts from your resume. If a job asks for a skill you do
              not have, it says so and suggests how to learn it or how to talk about it.
            </p>
            <p>You read and edit every letter before you send it yourself.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-16 md:px-8">
        <h2 className="text-2xl font-semibold tracking-tight">Try it with the next job you find</h2>
        <div className="flex flex-wrap gap-3">
          <DemoButton size="lg" />
          <Button size="lg" variant="outline" asChild>
            <Link href="/register">Create account</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
