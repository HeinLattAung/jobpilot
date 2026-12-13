import { RedirectIfLoggedIn } from '@/components/auth/RedirectIfLoggedIn';
import { Logo } from '@/components/common/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10">
      <RedirectIfLoggedIn />
      <Logo href="/" />
      <div className="bg-card w-full max-w-sm rounded-xl border p-6 shadow-sm">{children}</div>
    </main>
  );
}
