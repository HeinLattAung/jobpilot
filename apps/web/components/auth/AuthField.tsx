interface AuthFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Receives the props that link the input to its label and messages. */
  children: (props: {
    id: string;
    className: string;
    placeholder: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => React.ReactNode;
}

/** A glass field. The label rests inside it and moves up when there is something to read. */
export function AuthField({ id, label, hint, error, children }: AuthFieldProps) {
  const message = error ?? hint;
  return (
    <div className="grid gap-2">
      <div className="group relative">
        {children({
          id,
          // The label shows the name; the blank only tells the CSS that the field is empty.
          placeholder: ' ',
          className:
            'auth-field h-17 rounded-2xl border-white/12 bg-white/8 px-5 pt-6 pb-1 text-lg hover:border-white/30 hover:bg-white/10 focus-visible:border-primary focus-visible:bg-white/10 focus-visible:ring-primary/30 md:text-lg dark:bg-white/8',
          'aria-invalid': !!error,
          'aria-describedby': message ? `${id}-message` : undefined,
        })}
        <label
          htmlFor={id}
          className="pointer-events-none absolute top-3 left-5 text-xs text-white/85 transition-all duration-200 group-has-[input:placeholder-shown:not(:focus):not(:autofill)]:top-5 group-has-[input:placeholder-shown:not(:focus):not(:autofill)]:text-lg"
        >
          {label}
        </label>
      </div>
      {message && (
        <p
          id={`${id}-message`}
          role={error ? 'alert' : undefined}
          className={error ? 'text-destructive px-5 text-sm' : 'px-5 text-sm text-white/85'}
        >
          {message}
        </p>
      )}
    </div>
  );
}
