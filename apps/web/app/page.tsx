import Link from 'next/link';
import { MatchScoreRing } from '@/components/analysis/MatchScoreRing';
import { SkillChips } from '@/components/analysis/SkillChips';
import { TipsList } from '@/components/analysis/TipsList';
import { DemoButton } from '@/components/auth/DemoButton';
import { RedirectIfLoggedIn } from '@/components/auth/RedirectIfLoggedIn';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 md:px-8">
      <RedirectIfLoggedIn />
      <header className="flex items-center justify-between py-5">
        <Logo href="/" />
        <Button variant="ghost" asChild>
          <Link href="/login">Log in</Link>
        </Button>
      </header>
      <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[5fr_6fr]">
        <div className="grid gap-6">
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            See how well you fit a job before you apply
          </h1>
          <p className="text-muted-foreground max-w-prose text-lg text-pretty">
            Paste a job description. JobPilot compares it with your resume, shows what matches and
            what is missing, writes an honest cover letter, and tracks every application on a board.
          </p>
          <div className="flex flex-wrap gap-3">
            <DemoButton size="lg" />
            <Button size="lg" variant="outline" asChild>
              <Link href="/register">Create account</Link>
            </Button>
          </div>
          <p className="text-muted-foreground text-sm">
            The demo has sample data and needs no account.
          </p>
        </div>
        <section
          aria-label="Example analysis"
          className="bg-card grid gap-6 rounded-xl border p-5 shadow-lg md:p-7"
        >
          <div>
            <h2 className="text-lg font-semibold">Full Stack Developer</h2>
            <p className="text-muted-foreground text-sm">Northwind Labs, Bangkok</p>
          </div>
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="self-center sm:self-start">
              <MatchScoreRing score={82} />
            </div>
            <div className="grid flex-1 content-start gap-4">
              <SkillChips
                title="Matched"
                variant="matched"
                emptyText=""
                skills={['React', 'Next.js', 'PostgreSQL', 'NestJS']}
              />
              <SkillChips
                title="Missing"
                variant="missing"
                emptyText=""
                skills={['Go', 'Kubernetes']}
              />
            </div>
          </div>
          <TipsList
            tips={[
              'Lead with the NestJS API you built, and name its users or traffic.',
              'Mention your PostgreSQL work: schema design, indexes, migrations.',
              'Say you are learning Go. Do not list it as experience.',
            ]}
          />
        </section>
      </main>
    </div>
  );
}
