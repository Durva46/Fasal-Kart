import { useEffect, useRef, useState } from 'react';
import { useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

interface UseMagneticOptions {
  strength?: number;
}

/**
 * Quiet, critically damped magnetic pointer attraction (no spring bounce) for desktop controls.
 */
export function useMagnetic<T extends HTMLElement = HTMLElement>({
  strength = 0.24,
}: UseMagneticOptions = {}) {
  const ref = useRef<T | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Critically damped spring (high damping, zero oscillation/bounce)
  const x = useSpring(rawX, { stiffness: 320, damping: 38, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 38, mass: 0.4 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    setEnabled(finePointer && !shouldReduceMotion);
  }, [shouldReduceMotion]);

  const onMouseMove = (e: React.MouseEvent<T>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * strength);
    rawY.set(offsetY * strength);
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return {
    ref,
    style: enabled ? { x, y } : undefined,
    handlers: enabled
      ? { onMouseMove, onMouseLeave }
      : {},
  };
}
