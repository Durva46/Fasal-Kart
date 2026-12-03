import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

/**
 * FasalKart wordmark with animated leaf emblem.
 */
export function BrandLogo({ to = '/', size = 'md', onClick }) {
  const isLarge = size === 'lg';

  return (
    <Link
      to={to}
      onClick={onClick}
      className="inline-flex items-center gap-2.5 group focus-visible:rounded-2xl"
    >
      <motion.span
        whileHover={{ rotate: [-4, 8, -2, 0] }}
        transition={{ duration: 0.45 }}
        className={[
          'inline-flex items-center justify-center rounded-2xl bg-forest-gradient text-white shadow-soft',
          isLarge ? 'w-11 h-11' : 'w-10 h-10',
        ].join(' ')}
      >
        <Leaf className={isLarge ? 'w-6 h-6' : 'w-5 h-5'} strokeWidth={2.25} />
      </motion.span>

      <div className="flex flex-col leading-none">
        <span
          className={[
            'font-heading font-bold tracking-tight text-deep group-hover:text-deep-700 transition-colors',
            isLarge ? 'text-2xl' : 'text-xl',
          ].join(' ')}
        >
          Fasal<span className="text-fresh">Kart</span>
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-soil/70">
          Kisan Bazaar
        </span>
      </div>
    </Link>
  );
}

export default BrandLogo;
