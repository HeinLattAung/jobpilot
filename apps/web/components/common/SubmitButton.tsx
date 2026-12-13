import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = React.ComponentProps<typeof Button> & { pending: boolean };

/** A button that shows a spinner and cannot be pressed twice while its request is running. */
export function SubmitButton({ pending, children, disabled, ...props }: Props) {
  return (
    <Button type="submit" disabled={pending || disabled} aria-busy={pending} {...props}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}
