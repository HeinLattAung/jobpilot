'use client';

import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type RegisterInput } from '@jobpilot/shared';
import { useForm } from 'react-hook-form';
import { DemoButton } from '@/components/auth/DemoButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { FormField } from '@/components/common/FormField';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Input } from '@/components/ui/input';
import { useLogin, useRegister } from '@/hooks/useSession';
import { errorMessage } from '@/lib/api-client';

const TEXT = {
  login: {
    title: 'Log in',
    submit: 'Log in',
    other: 'New here?',
    link: 'Create an account',
    href: '/register',
  },
  register: {
    title: 'Create your account',
    submit: 'Create account',
    other: 'Already have an account?',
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
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">{text.title}</h1>
      <form onSubmit={submit} noValidate className="grid gap-4">
        {isRegister && (
          <FormField id="name" label="Name" error={errors.name?.message}>
            {(props) => <Input {...props} autoComplete="name" {...form.register('name')} />}
          </FormField>
        )}
        <FormField id="email" label="Email" error={errors.email?.message}>
          {(props) => (
            <Input {...props} type="email" autoComplete="email" {...form.register('email')} />
          )}
        </FormField>
        <FormField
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
        </FormField>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {errorMessage(error)}
          </p>
        )}
        <SubmitButton size="lg" pending={isPending}>
          {text.submit}
        </SubmitButton>
      </form>
      <div className="grid gap-2 border-t pt-6">
        <DemoButton variant="outline" size="lg" />
        <p className="text-muted-foreground text-center text-sm">
          Look around with sample data. No account needed.
        </p>
      </div>
      <p className="text-muted-foreground text-center text-sm">
        {text.other}{' '}
        <Link href={text.href} className="text-primary font-medium hover:underline">
          {text.link}
        </Link>
      </p>
    </div>
  );
}
