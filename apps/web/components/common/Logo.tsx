import Link from 'next/link';
import { Send } from 'lucide-react';

export function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg">
        <Send className="size-4" aria-hidden />
      </span>
      JobPilot
    </Link>
  );
}
