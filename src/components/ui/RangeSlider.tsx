import { useId } from 'react';
import { cn } from '../../lib/cn';

interface RangeSliderProps {
  label?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (val: number) => string;
  className?: string;
}

/**
 * Editorial hairline range slider with Forest 900 progress fill and formatted readout.
 */
export function RangeSlider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue = (v) => String(v),
  className,
}: RangeSliderProps) {
  const id = useId();
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className={cn('w-full space-y-3', className)}>
      <div className="flex items-center justify-between gap-4">
        {label ? (
          <label
            htmlFor={id}
            className="font-sans text-xs font-medium uppercase tracking-[0.12em] text-stone-500"
          >
            {label}
          </label>
        ) : (
          <span />
        )}
        <span className="font-sans text-sm font-medium text-ink-900 tabular-nums">
          {formatValue(value)}
        </span>
      </div>

      <div className="relative h-6 flex items-center">
        {/* Track */}
        <div className="w-full h-[2px] bg-ink-900/15 relative overflow-hidden">
          <div
            className="h-full bg-forest-900 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Native accessible range overlaid cleanly */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        {/* Visual Thumb */}
        <span
          aria-hidden="true"
          style={{ left: `calc(${pct}% - 7px)` }}
          className="pointer-events-none absolute w-3.5 h-3.5 rounded-full bg-forest-900 border-2 border-ivory-50 ring-1 ring-forest-900 transition-all duration-150"
        />
      </div>

      <div className="flex justify-between text-[11px] text-stone-500 tabular-nums">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
}
