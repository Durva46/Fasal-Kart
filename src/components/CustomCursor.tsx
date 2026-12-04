import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { useLowDataMode } from '../hooks/useLowDataMode';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, label, [data-cursor="interactive"]';

/**
 * Desktop-only editorial pointer dot that expands smoothly over interactive controls.
 * Disabled in Low Data Mode or reduced motion.
 */
export function CustomCursor() {
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Critically damped tracking — crisp follow with zero bounce
  const x = useSpring(mouseX, { stiffness: 520, damping: 42, mass: 0.25 });
  const y = useSpring(mouseY, { stiffness: 520, damping: 42, mass: 0.25 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || shouldReduceMotion || isLowData) {
      setActive(false);
      return;
    }

    setActive(true);

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      setHoveringInteractive(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [mouseX, mouseY, shouldReduceMotion, isLowData, visible]);

  if (!active) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x,
        y,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: hoveringInteractive ? 3.2 : 1,
      }}
      transition={{
        duration: 0.28,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={[
        'fixed top-0 left-0 z-[100] pointer-events-none rounded-full transition-colors duration-300',
        hoveringInteractive
          ? 'w-3 h-3 bg-ochre-500/20 border border-forest-900/50 backdrop-blur-[1px]'
          : 'w-2.5 h-2.5 bg-forest-900',
      ].join(' ')}
    />
  );
}
