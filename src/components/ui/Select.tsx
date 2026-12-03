import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
  containerClassName?: string;
}

/**
 * Editorial select control with thin Lucide chevron and hairline focus state.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, helperText, error, className, containerClassName, id, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={cn('w-full space-y-2', containerClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-stone-500"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full appearance-none bg-transparent text-ink-900 font-sans text-sm',
            'min-h-[48px] pl-4 pr-10 py-2.5 rounded-card border cursor-pointer',
            'transition-colors duration-500 ease-editorial focus:outline-none',
            error
              ? 'border-red-700 focus:border-red-800'
              : 'border-ink-900/20 hover:border-ink-900/35 focus:border-forest-900',
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-ivory-50 text-ink-900">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
      </div>

      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className="text-xs text-stone-500">{helperText}</p>
      )}
    </div>
  );
});
