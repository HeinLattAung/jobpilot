import Link from 'next/link';
import { Send } from 'lucide-react';

/** Takes the text colour around it, so it works on the navy frame and on a light page. */
export function Logo({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="focus-visible:ring-ring flex w-fit items-center gap-2.5 rounded-lg text-lg font-semibold tracking-tight outline-none focus-visible:ring-2"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-[#1b57d6] text-white">
        <Send className="size-4" aria-hidden />
      </span>
      JobPilot
    </Link>
  );
}
