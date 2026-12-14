import Link from 'next/link';

/** Takes the text colour around it, so it works on the black frame and on a light page. */
export function Logo({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="focus-visible:ring-ring flex w-fit items-center gap-2.5 rounded-lg text-lg font-medium tracking-[-0.02em] outline-none focus-visible:ring-2"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
        <LogoMark className="size-5.5" />
      </span>
      JobPilot
    </Link>
  );
}

/** The letters J and P share one line. The files for other uses are in /brand. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0.25 0 64 64"
      className={className}
      fill="none"
      strokeWidth="8.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path className="stroke-[#c9bcff]" d="M31 9H41.5a12 12 0 0 1 0 24H31" />
      <path className="stroke-current" d="M31 9V45a10 10 0 0 1-20 0" />
    </svg>
  );
}
