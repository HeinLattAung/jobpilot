import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { Glass } from '@/components/common/Glass';
import { Logo } from '@/components/common/Logo';

const GROUPS = [
  {
    title: 'Product',
    links: [
      { label: 'Example match', href: '#match' },
      { label: 'Features', href: '#features' },
      { label: 'Source code', href: 'https://github.com/HeinLattAung/jobpilot' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', href: '/login' },
      { label: 'Create account', href: '/register' },
    ],
  },
];

/** No panel: the ribbon runs from edge to edge, and the words pass between it and the drops. */
export function SiteFooter() {
  return (
    <footer>
      <div
        className="relative isolate flex h-[22rem] items-center overflow-hidden md:h-[46vw] md:max-h-[52rem]"
        aria-hidden
      >
        <Glass
          shape="wave"
          className="absolute inset-0 -z-10 size-full object-cover brightness-[.8]"
        />
        <div className="animate-marquee flex w-max [animation-duration:45s]">
          {[0, 1].map((half) => (
            <p
              key={half}
              className="flex text-[clamp(5rem,14vw,15rem)] leading-none tracking-[-0.045em] whitespace-nowrap"
            >
              {[0, 1].map((copy) => (
                <span key={copy} className="pr-[0.3em]">
                  Know your fit. Then apply.
                </span>
              ))}
            </p>
          ))}
        </div>
        <Glass
          shape="drop1"
          className="animate-float absolute top-[38%] left-[54%] w-32 md:w-[17vw]"
        />
        <Glass
          shape="drop3"
          className="animate-float absolute bottom-[4%] left-[14%] w-20 [animation-delay:-3s] md:w-[10vw]"
        />
      </div>
      <div className="mx-auto max-w-[76rem] px-5 pt-16 pb-10 md:px-10 md:pt-24">
        <nav aria-label="Footer" className="grid gap-14 md:grid-cols-[42fr_58fr] md:gap-0">
          {GROUPS.map(({ title, links }) => (
            <ul key={title} aria-label={title} className="grid content-start gap-3 md:gap-4">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="hover:text-primary focus-visible:ring-ring rounded-sm text-4xl tracking-[-0.025em] transition-colors outline-none focus-visible:ring-2 md:text-6xl"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <div className="mt-16 h-px bg-linear-to-r from-white/60 to-transparent md:mt-24" />
        <div className="flex items-center justify-between gap-6 pt-8">
          <Logo href="/" />
          <a
            href="#top"
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex items-center gap-3 rounded-full text-sm outline-none focus-visible:ring-2"
          >
            Back to top
            <span className="grid size-11 place-items-center rounded-full border border-current">
              <ArrowUp className="size-4" aria-hidden />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
