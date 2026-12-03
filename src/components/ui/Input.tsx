import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

interface CommonProps {
  label?: string;
  helperText?: string;
  error?: string;
  containerClassName?: string;
}

type InputProps = CommonProps &
  (
    | ({ as?: 'input' } & InputHTMLAttributes<HTMLInputElement>)
    | ({ as: 'textarea'; rows?: number } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  );

/**
 * Editorial input / textarea with 1px hairline border and quiet focus transitions.
 */
export const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  function Input(
    { label, helperText, error, as = 'input', className, containerClassName, id, ...props },
    ref
  ) {
    const generatedId = useId();
    const fieldId = id || generatedId;
    const isTextarea = as === 'textarea';

    const sharedClasses = cn(
      'w-full bg-transparent text-ink-900 placeholder:text-stone-500/65 font-sans text-sm',
      'border rounded-card px-4 transition-colors duration-500 ease-editorial focus:outline-none',
      error
        ? 'border-red-700 focus:border-red-800'
        : 'border-ink-900/20 hover:border-ink-900/35 focus:border-forest-900',
      isTextarea ? 'py-3 min-h-[104px]' : 'min-h-[48px] py-2.5',
      className
    );

    return (
      <div className={cn('w-full space-y-2', containerClassName)}>
        {label && (
          <label
            htmlFor={fieldId}
            className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-stone-500"
          >
            {label}
          </label>
        )}

        {isTextarea ? (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            id={fieldId}
            className={sharedClasses}
            {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            ref={ref as React.Ref<HTMLInputElement>}
            id={fieldId}
            className={sharedClasses}
            {...(props as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        {error ? (
          <p className="text-xs text-red-700" role="alert">
            {error}
          </p>
        ) : (
          helperText && <p className="text-xs text-stone-500">{helperText}</p>
        )}
      </div>
    );
  }
);
