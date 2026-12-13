import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

const CONTROL_BASE =
  'w-full min-h-[48px] rounded-lg bg-white border px-4 py-2.5 text-[max(1rem,1em)] text-[#0A0A0A] placeholder:text-[#71717A]/70 transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A059] focus-visible:outline-offset-2';

interface SharedFieldProps {
  label: string;
  hint?: string;
  error?: string;
  requiredMark?: boolean;
  suffixAction?: ReactNode;
}

export const TextField = forwardRef<
  HTMLInputElement,
  SharedFieldProps & InputHTMLAttributes<HTMLInputElement>
>(function TextField(
  { label, hint, error, requiredMark, suffixAction, id, className = '', ...rest },
  ref
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={fieldId}
        className="text-sm font-medium text-[#0A0A0A] flex items-center gap-1"
      >
        <span>{label}</span>
        {(requiredMark || rest.required) && (
          <span className="text-[#C5A059]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${CONTROL_BASE} ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626]'
              : 'border-[#D4D4D0] hover:border-[#0A0A0A]/45 focus:border-[#0A0A0A]'
          } ${suffixAction ? 'pl-12' : ''} ${className}`}
          {...rest}
        />
        {suffixAction && (
          <div className="absolute inset-y-0 left-2 flex items-center">{suffixAction}</div>
        )}
      </div>
      {hint && !error && (
        <span id={hintId} className="text-xs text-[#71717A]">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs text-[#B91C1C] font-medium">
          {error}
        </span>
      )}
    </div>
  );
});

export const SelectField = forwardRef<
  HTMLSelectElement,
  SharedFieldProps & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }
>(function SelectField(
  { label, hint, error, requiredMark, id, className = '', children, ...rest },
  ref
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={fieldId}
        className="text-sm font-medium text-[#0A0A0A] flex items-center gap-1"
      >
        <span>{label}</span>
        {(requiredMark || rest.required) && (
          <span className="text-[#C5A059]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} cursor-pointer ${
          error
            ? 'border-[#DC2626]'
            : 'border-[#D4D4D0] hover:border-[#0A0A0A]/45 focus:border-[#0A0A0A]'
        } ${className}`}
        {...rest}
      >
        {children}
      </select>
      {hint && !error && (
        <span id={hintId} className="text-xs text-[#71717A]">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs text-[#B91C1C] font-medium">
          {error}
        </span>
      )}
    </div>
  );
});

export const TextareaField = forwardRef<
  HTMLTextAreaElement,
  SharedFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextareaField(
  { label, hint, error, requiredMark, id, className = '', ...rest },
  ref
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={fieldId}
        className="text-sm font-medium text-[#0A0A0A] flex items-center gap-1"
      >
        <span>{label}</span>
        {(requiredMark || rest.required) && (
          <span className="text-[#C5A059]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} min-h-[112px] resize-y ${
          error
            ? 'border-[#DC2626]'
            : 'border-[#D4D4D0] hover:border-[#0A0A0A]/45 focus:border-[#0A0A0A]'
        } ${className}`}
        {...rest}
      />
      {hint && !error && (
        <span id={hintId} className="text-xs text-[#71717A]">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs text-[#B91C1C] font-medium">
          {error}
        </span>
      )}
    </div>
  );
});
