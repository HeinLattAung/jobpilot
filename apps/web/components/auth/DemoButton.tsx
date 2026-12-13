'use client';

import { toast } from 'sonner';
import { SubmitButton } from '@/components/common/SubmitButton';
import { useDemoLogin } from '@/hooks/useSession';
import { errorMessage } from '@/lib/api-client';

type Props = Omit<React.ComponentProps<typeof SubmitButton>, 'pending' | 'onClick' | 'type'>;

/** The page it is on redirects to the board once the session exists. */
export function DemoButton(props: Props) {
  const demo = useDemoLogin();
  return (
    <SubmitButton
      {...props}
      type="button"
      pending={demo.isPending}
      onClick={() => demo.mutate(undefined, { onError: (e) => toast.error(errorMessage(e)) })}
    >
      Try demo
    </SubmitButton>
  );
}
