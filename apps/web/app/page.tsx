import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MatchScoreGauge } from '@/components/analysis/MatchScoreGauge';
import { SkillChips } from '@/components/analysis/SkillChips';
import { TipsList } from '@/components/analysis/TipsList';
import { DemoButton } from '@/components/auth/DemoButton';
import { RedirectIfLoggedIn } from '@/components/auth/RedirectIfLoggedIn';
import { Glass } from '@/components/common/Glass';
import { Logo } from '@/components/common/Logo';
import { FeatureList } from '@/components/landing/FeatureList';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { SkillMarquee } from '@/components/landing/SkillMarquee';
import { Button } from '@/components/ui/button';

const WRAP = 'mx-auto max-w-[76rem] px-5 md:px-10';
const HEADING = 'text-4xl leading-[1.08] font-normal tracking-[-0.025em] text-balance md:text-6xl';
const NAV_LINK =
  'focus-visible:ring-ring rounded-sm text-sm text-white/85 outline-none hover:text-white focus-visible:ring-2';
const START_LINKS = [
  { label: 'Create an account', href: '/register' },
  { label: 'See an example match', href: '#match' },
  { label: 'What it can do', href: '#features' },
  { label: 'Read the code', href: 'https://github.com/HeinLattAung/jobpilot' },
];

/** Always dark: the glass needs a black room. */
export default function Home() {
  return (
    <div id="top" className="dark bg-background text-foreground overflow-x-clip scheme-dark">
      <RedirectIfLoggedIn />
      <header className={`${WRAP} relative z-10 flex items-center gap-8 py-6`}>
        <Logo href="/" />
        <nav aria-label="Page" className="hidden gap-7 md:flex">
          <a href="#match" className={NAV_LINK}>
            Example match
          </a>
          <a href="#features" className={NAV_LINK}>
            Features
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-6">
          <Link href="/login" className={NAV_LINK}>
            Log in
          </Link>
          <Button className="hidden sm:inline-flex" asChild>
            <Link href="/register">Create account</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className={`${WRAP} relative isolate pt-10 pb-24 md:pt-16 md:pb-36`}>
          <Glass
            shape="loop"
            priority
            className="absolute top-24 left-1/2 -z-10 w-[46rem] max-w-none -translate-x-1/2 md:top-10 md:w-[min(100%,84rem)]"
          />
          <h1 className="text-[clamp(3.25rem,8.6vw,7.5rem)] leading-none font-normal tracking-[-0.04em]">
            Know your fit.
            <span className="mt-[0.22em] block md:ml-[42%]">Then apply.</span>
          </h1>
          <div className="mt-72 grid max-w-md gap-7 md:mt-72 md:ml-[42%] lg:mt-80">
            <p className="text-lg text-pretty md:text-xl">
              Paste a job description. JobPilot compares it with your resume, shows what is missing,
              and helps you with the letter, the interview and the follow-up.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <DemoButton size="lg" className="h-12 px-7 text-base" />
              <span className="text-frame-muted text-sm">Sample data, no account needed</span>
            </div>
          </div>
        </section>

        <section aria-label="Getting started" className={WRAP}>
          <div className="h-px bg-linear-to-r from-white/60 to-transparent" />
          <div className="grid items-center gap-8 py-10 md:grid-cols-2">
            <div className="flex items-center gap-5">
              <Glass shape="loop" className="w-24" />
              <h2 className="text-3xl tracking-[-0.02em] md:text-4xl">Getting started</h2>
            </div>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {START_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={`${NAV_LINK} inline-flex items-center gap-1.5`}>
                    {label} <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="h-px bg-linear-to-r from-white/60 to-transparent" />
        </section>

        <section
          id="match"
          className={`${WRAP} grid scroll-mt-8 items-center gap-14 py-28 md:py-40 lg:grid-cols-[5fr_6fr] lg:gap-20`}
        >
          <div className="grid gap-6">
            <h2 className={HEADING}>An honest answer, not a pep talk</h2>
            <p className="text-frame-muted max-w-md text-lg text-pretty">
              If a job asks for a skill you do not have, JobPilot says so, and suggests how to learn
              it or how to talk about it. It never invents experience for you.
            </p>
          </div>
          <div className="relative isolate">
            <Glass
              shape="drop2"
              className="animate-float absolute -top-24 -right-10 -z-10 w-56 md:-top-32 md:w-72"
            />
            <Glass
              shape="drop3"
              className="animate-float absolute -bottom-16 -left-14 -z-10 w-40 [animation-delay:-4s] md:w-52"
            />
            <section
              aria-label="Example analysis"
              className="edge-lit bg-[#14131b]/85 grid gap-7 rounded-3xl p-6 backdrop-blur-xl md:p-9"
            >
              <div>
                <h3 className="text-2xl tracking-[-0.02em]">Full Stack Developer</h3>
                <p className="text-frame-muted">Northwind Labs, Bangkok</p>
              </div>
              <MatchScoreGauge score={82} />
              <div className="grid gap-6 sm:grid-cols-[3fr_2fr]">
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
          </div>
        </section>

        <section id="features" className={`${WRAP} scroll-mt-8 pb-28 md:pb-40`}>
          <h2 className={HEADING}>From the job ad to the offer</h2>
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <FeatureList />
            <div className="relative mx-auto hidden aspect-square w-full max-w-lg lg:block">
              <Glass shape="drop1" className="animate-float absolute top-0 left-[6%] w-[54%]" />
              <Glass
                shape="drop2"
                className="animate-float absolute bottom-0 left-0 w-[52%] [animation-delay:-5s]"
              />
              <Glass
                shape="drop3"
                className="animate-float absolute right-0 bottom-[16%] w-[42%] [animation-delay:-2s]"
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="skills" className="pb-28 md:pb-40">
          <h2 id="skills" className={`${WRAP} ${HEADING} mb-14`}>
            It reads the whole ad, so you see every skill
          </h2>
          <SkillMarquee />
        </section>

        <section className="relative isolate grid min-h-[36rem] place-items-center overflow-hidden px-5 py-24 text-center md:min-h-[46rem]">
          <Glass
            shape="plane"
            className="absolute top-1/2 left-1/2 -z-10 w-[36rem] max-w-none -translate-x-1/2 -translate-y-1/2 brightness-[.6] saturate-[1.9] md:w-[52rem]"
          />
          <div className="grid justify-items-center gap-8">
            <h2 className="text-5xl leading-none tracking-[-0.035em] text-balance md:text-8xl">
              Ready for the next one?
            </h2>
            <Button size="lg" className="h-12 px-7 text-base" asChild>
              <Link href="/register">Create account</Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
