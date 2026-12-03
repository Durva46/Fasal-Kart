import { motion } from 'framer-motion';
import { Sprout } from 'lucide-react';
import { Badge } from './Badge';

/**
 * Consistent section title block with eyebrow badge, Poppins heading, and subtitle.
 */
export function SectionHeading({
  eyebrow = '',
  title,
  subtitle = '',
  align = 'left',
  as = 'h2',
  showSprout = true,
  animate = true,
  className = '',
}) {
  const HeadingTag = as;
  const isCentered = align === 'center';

  const content = (
    <div
      className={[
        'max-w-2xl',
        isCentered ? 'mx-auto text-center' : 'text-left',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {eyebrow && (
        <div className={isCentered ? 'flex justify-center mb-3' : 'mb-3'}>
          <Badge
            variant="green"
            size="md"
            icon={showSprout ? <Sprout className="w-4 h-4" /> : null}
          >
            {eyebrow}
          </Badge>
        </div>
      )}

      <HeadingTag className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-deep leading-tight">
        {title}
      </HeadingTag>

      {subtitle && (
        <p className="mt-3 text-base sm:text-lg text-soil/80 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );

  if (!animate) return content;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      {content}
    </motion.div>
  );
}

export default SectionHeading;
