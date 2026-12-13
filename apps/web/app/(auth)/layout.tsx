import { RedirectIfLoggedIn } from '@/components/auth/RedirectIfLoggedIn';
import { Logo } from '@/components/common/Logo';
import { FlightRoute } from '@/components/landing/FlightRoute';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <RedirectIfLoggedIn />
      <aside className="bg-frame text-frame-foreground relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <Logo href="/" />
        <FlightRoute className="absolute inset-x-0 top-1/4 w-full" />
        <div className="grid max-w-md gap-4">
          <p className="text-3xl leading-tight font-semibold tracking-tight text-balance">
            Know which jobs fit before you spend an evening applying
          </p>
          <p className="text-frame-muted text-pretty">
            Match scores, honest cover letters and one board for every application.
          </p>
        </div>
      </aside>
      <main className="flex flex-col items-center justify-center gap-10 px-4 py-10">
        <div className="lg:hidden">
          <Logo href="/" />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
