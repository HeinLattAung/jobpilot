import { Label } from '@/components/ui/label';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Receives the props that link the control to its label and messages. */
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => React.ReactNode;
}

export function FormField({ id, label, required, hint, error, children }: FormFieldProps) {
  const message = error ?? hint;
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-muted-foreground" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby': message ? `${id}-message` : undefined,
      })}
      {message && (
        <p
          id={`${id}-message`}
          role={error ? 'alert' : undefined}
          className={error ? 'text-destructive text-sm' : 'text-muted-foreground text-sm'}
        >
          {message}
        </p>
      )}
    </div>
  );
}
