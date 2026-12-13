'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateProfileSchema, type UpdateProfileInput, type UserProfile } from '@jobpilot/shared';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormField } from '@/components/common/FormField';
import { PageHeader } from '@/components/common/PageHeader';
import { AiUsageNote } from '@/components/interview/AiUsageNote';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api-client';
import { authStore, useAuth } from '@/lib/auth-store';

export function SettingsPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <PageHeader title="Settings" />
      {user.isDemo ? (
        <p className="bg-accent rounded-xl px-4 py-3 text-sm">
          The demo account is shared, so its settings cannot be changed.
        </p>
      ) : (
        <>
          <ProfileForm user={user} />
          <AiRequests />
          <DeleteAccount />
        </>
      )}
    </div>
  );
}

function AiRequests() {
  return (
    <section className="bg-card grid gap-2 rounded-2xl border dark:border-transparent p-4 md:p-6">
      <h2 className="font-semibold">AI requests</h2>
      <AiUsageNote />
      <p className="text-muted-foreground text-sm">
        Match scores, resume suggestions, cover letters, interview questions and feedback each use
        one. The limit is renewed at midnight UTC.
      </p>
    </section>
  );
}

function ProfileForm({ user }: { user: UserProfile }) {
  const save = useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      api<UserProfile>('/auth/me', { method: 'PATCH', body: input }),
    onSuccess: (updated) => {
      authStore.setUser(updated);
      toast.success('Profile saved');
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const { register, handleSubmit, formState } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: user.name },
  });

  return (
    <form
      onSubmit={handleSubmit((input) => save.mutate(input))}
      noValidate
      className="bg-card grid gap-4 rounded-2xl border dark:border-transparent p-4 md:p-6"
    >
      <h2 className="font-semibold">Profile</h2>
      <FormField
        id="name"
        label="Name"
        hint="Used to sign your cover letters."
        error={formState.errors.name?.message}
      >
        {(props) => <Input {...props} autoComplete="name" {...register('name')} />}
      </FormField>
      <p className="text-muted-foreground text-sm break-all">Email: {user.email}</p>
      <SubmitButton className="w-fit" pending={save.isPending}>
        Save profile
      </SubmitButton>
    </form>
  );
}

function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: () => api<null>('/auth/me', { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Account deleted');
      authStore.clear();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <section className="bg-card grid gap-4 rounded-2xl border dark:border-transparent p-4 md:p-6">
      <h2 className="font-semibold">Delete account</h2>
      <p className="text-muted-foreground text-sm">
        Deletes your account, resumes, jobs, cover letters and interview practice for good.
      </p>
      <SubmitButton
        type="button"
        variant="destructive"
        className="w-fit"
        pending={remove.isPending}
        onClick={() => setConfirming(true)}
      >
        Delete account
      </SubmitButton>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete your account?"
        description="All your data is deleted and cannot be recovered."
        confirmLabel="Delete account"
        onConfirm={() => remove.mutate()}
      />
    </section>
  );
}
