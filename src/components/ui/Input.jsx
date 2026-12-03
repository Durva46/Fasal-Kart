import { forwardRef, useId } from 'react';

/**
 * Accessible, large tap-target input (or textarea) tailored for mobile-first farmers.
 */
export const Input = forwardRef(function Input(
  {
    label,
    helperText,
    error,
    leftIcon = null,
    rightIcon = null,
    as = 'input',
    rows = 4,
    className = '',
    containerClassName = '',
    id: providedId,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = providedId || generatedId;
  const isTextarea = as === 'textarea';
  const Field = isTextarea ? 'textarea' : 'input';

  return (
    <div className={['w-full', containerClassName].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={inputId}
          className="block font-heading text-sm font-semibold text-soil mb-2"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && !isTextarea && (
          <span className="absolute left-4 text-soil/60 pointer-events-none inline-flex">
            {leftIcon}
          </span>
        )}

        <Field
          ref={ref}
          id={inputId}
          rows={isTextarea ? rows : undefined}
          className={[
            'w-full bg-card text-soil placeholder:text-soil/45 font-body text-base',
            'rounded-2xl border-2 transition-all duration-200',
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100'
              : 'border-soil/15 focus:border-fresh focus:ring-4 focus:ring-fresh/15',
            'focus:outline-none shadow-sm',
            isTextarea ? 'py-3.5 px-4' : 'min-h-[50px] py-3',
            !isTextarea && (leftIcon ? 'pl-11' : 'pl-4'),
            !isTextarea && (rightIcon ? 'pr-11' : 'pr-4'),
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />

        {rightIcon && !isTextarea && (
          <span className="absolute right-4 text-soil/60 inline-flex">
            {rightIcon}
          </span>
        )}
      </div>

      {error ? (
        <p className="mt-1.5 text-sm font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : (
        helperText && (
          <p className="mt-1.5 text-sm text-soil/70">{helperText}</p>
        )
      )}
    </div>
  );
});

export default Input;
