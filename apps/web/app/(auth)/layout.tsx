import { RedirectIfLoggedIn } from '@/components/auth/RedirectIfLoggedIn';

/** The same black room as the landing page it is reached from. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark bg-background text-foreground relative isolate min-h-dvh overflow-hidden scheme-dark">
      <RedirectIfLoggedIn />
      <div className="mx-auto flex min-h-dvh max-w-[90rem] flex-col px-5 py-6 md:px-10 lg:px-14">
        {children}
      </div>
    </div>
  );
}
