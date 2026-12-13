'use client';

import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type RegisterInput } from '@jobpilot/shared';
import { useForm } from 'react-hook-form';
import { DemoButton } from '@/components/auth/DemoButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Glass } from '@/components/common/Glass';
import { Logo } from '@/components/common/Logo';
import { AuthField } from '@/components/auth/AuthField';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin, useRegister } from '@/hooks/useSession';
import { errorMessage } from '@/lib/api-client';

const TEXT = {
  login: {
    title: 'Log in',
    glass: 'log-in',
    glassSize: 'w-52 sm:w-72 lg:w-[24vw] lg:max-w-[28rem]',
    submit: 'Log in',
    other: 'New here?',
    link: 'Create account',
    href: '/register',
  },
  register: {
    title: 'New account',
    glass: 'new-account',
    glassSize: 'w-full max-w-sm sm:max-w-lg lg:max-w-[52rem]',
    submit: 'Create account',
    other: 'Have an account?',
    link: 'Log in',
    href: '/login',
  },
} as const;

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const login = useLogin();
  const registerUser = useRegister();
  const { error, isPending } = isRegister ? registerUser : login;
  const text = TEXT[mode];

  const form = useForm<RegisterInput>({
    // The login schema has no name; the extra empty field is dropped when it is parsed.
    resolver: zodResolver(isRegister ? registerSchema : loginSchema) as never,
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = form.formState;
  const submit = form.handleSubmit((values) =>
    isRegister ? registerUser.mutate(values) : login.mutate(values),
  );

  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <Logo href="/" />
        <p className="text-muted-foreground flex items-center gap-4 text-sm">
          <span className="hidden sm:inline">{text.other}</span>
          <Button variant="outline" className="text-foreground" asChild>
            <Link href={text.href}>{text.link}</Link>
          </Button>
        </p>
      </header>
      <main className="grid flex-1 content-start gap-x-16 pt-10 pb-10 lg:grid-cols-[minmax(0,1fr)_27rem] lg:content-stretch lg:pt-[7vh] xl:grid-cols-[minmax(0,1fr)_32rem]">
        <div className="relative self-start">
          <h1>
            <span className="sr-only">{text.title}</span>
            <Glass shape={text.glass} priority className={text.glassSize} />
          </h1>
          {/* Hangs under the title, so the two never touch, whatever the screen size. */}
          <Glass
            shape="loop"
            priority
            className="absolute top-full left-1/2 -z-10 -mt-8 w-[46rem] max-w-none -translate-x-1/2 sm:w-[60rem] lg:-left-[5vw] lg:mt-[-6vh] lg:w-[min(84vw,140vh)] lg:translate-x-0"
          />
        </div>
        <form
          onSubmit={submit}
          noValidate
          className="edge-lit mt-44 grid gap-4 rounded-[2rem] bg-white/4 p-5 shadow-2xl shadow-black/60 backdrop-blur-lg backdrop-brightness-50 backdrop-saturate-150 sm:mx-auto sm:mt-72 sm:w-full sm:max-w-lg sm:p-8 lg:mt-0 lg:mb-[7vh] lg:self-center lg:p-10"
        >
          {isRegister && (
            <AuthField id="name" label="Name" error={errors.name?.message}>
              {(props) => <Input {...props} autoComplete="name" {...form.register('name')} />}
            </AuthField>
          )}
          <AuthField id="email" label="Email" error={errors.email?.message}>
            {(props) => (
              <Input {...props} type="email" autoComplete="email" {...form.register('email')} />
            )}
          </AuthField>
          <AuthField
            id="password"
            label="Password"
            hint={isRegister ? 'At least 8 characters' : undefined}
            error={errors.password?.message}
          >
            {(props) => (
              <PasswordInput
                {...props}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                {...form.register('password')}
              />
            )}
          </AuthField>
          {error && (
            <p role="alert" className="text-destructive px-5">
              {errorMessage(error)}
            </p>
          )}
          <SubmitButton
            className="mt-2 h-15 rounded-2xl text-lg shadow-[0_12px_40px_-8px_var(--brand)]"
            pending={isPending}
          >
            {text.submit}
          </SubmitButton>
          <DemoButton
            variant="ghost"
            className="h-15 rounded-2xl border border-white/20 text-lg hover:border-white/40"
          />
          <p className="text-center text-sm text-white/85">
            The demo opens with sample data. No account needed.
          </p>
        </form>
      </main>
    </>
  );
}
