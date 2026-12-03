import { useId } from 'react';
import { motion } from 'framer-motion';
import { EDITORIAL_EASE } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface CheckboxProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Editorial checkbox with 1px hairline box and smooth check stroke draw.
 */
export function Checkbox({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  className,
}: CheckboxProps) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex items-start gap-3 select-none cursor-pointer group',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      <span className="relative inline-flex items-center justify-center w-5 h-5 mt-0.5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={cn(
            'w-5 h-5 rounded-[4px] border transition-colors duration-500 ease-editorial flex items-center justify-center',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-forest-900 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ivory-50',
            checked
              ? 'bg-forest-900 border-forest-900'
              : 'bg-transparent border-ink-900/30 group-hover:border-forest-900'
          )}
        >
          <svg viewBox="0 0 14 14" className="w-3 h-3" fill="none" aria-hidden="true">
            <motion.path
              d="M2.5 7.2L5.5 10.2L11.5 3.8"
              stroke="#F7F4EC"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            />
          </svg>
        </span>
      </span>

      <span className="space-y-0.5">
        <span className="block text-sm font-medium text-ink-900">{label}</span>
        {description && (
          <span className="block text-xs text-stone-500">{description}</span>
        )}
      </span>
    </label>
  );
}
