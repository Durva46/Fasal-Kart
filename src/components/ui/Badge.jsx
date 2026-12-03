const VARIANT_CLASSES = {
  green: 'bg-fresh/15 text-deep border border-fresh/30',
  deep: 'bg-deep text-white border border-deep',
  gold: 'bg-harvest/20 text-soil-dark border border-harvest/45',
  soil: 'bg-soil/10 text-soil border border-soil/20',
  cream: 'bg-cream-warm text-soil border border-soil/15',
  outline: 'bg-transparent text-deep border border-deep/30',
  danger: 'bg-red-50 text-red-700 border border-red-200',
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-0.5 text-xs gap-1.5',
  md: 'px-3.5 py-1 text-sm gap-2',
};

/**
 * Pill badge for crop tags, mandi status, organic labels, and alerts.
 */
export function Badge({
  children,
  variant = 'green',
  size = 'md',
  icon = null,
  dot = false,
  pulse = false,
  className = '',
}) {
  return (
    <span
      className={[
        'inline-flex items-center font-medium rounded-full whitespace-nowrap',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.green,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dot && (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          {pulse && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-65" />
          )}
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {icon && <span className="shrink-0 inline-flex">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
