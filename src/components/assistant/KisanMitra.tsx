import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn';
import { ASSISTANT_NAME, type KisanMitraState } from './constants';

import avatarImg from '../../assets/assistant/avatar.webp';
import idleImg from '../../assets/assistant/idle.webp';
import idleBlinkImg from '../../assets/assistant/idle-blink.webp';
import greetingImg from '../../assets/assistant/greeting.webp';
import talkingOpenImg from '../../assets/assistant/talking-open.webp';
import talkingClosedImg from '../../assets/assistant/talking-closed.webp';
import listeningImg from '../../assets/assistant/listening.webp';
import thinkingImg from '../../assets/assistant/thinking.webp';
import pointingImg from '../../assets/assistant/pointing.webp';

export const ASSISTANT_AVATAR_SRC = avatarImg;

export const KISAN_MITRA_POSE_ASSETS = {
  idle: idleImg,
  idleBlink: idleBlinkImg,
  greeting: greetingImg,
  talkingOpen: talkingOpenImg,
  talkingClosed: talkingClosedImg,
  listening: listeningImg,
  thinking: thinkingImg,
  pointing: pointingImg,
} as const;

const ALL_PRELOAD_SRCS = Object.values(KISAN_MITRA_POSE_ASSETS);

type PoseKey = keyof typeof KISAN_MITRA_POSE_ASSETS;

export type KisanMitraSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<KisanMitraSize, string> = {
  sm: 'w-32 h-32',
  md: 'w-48 h-48',
  lg: 'w-64 h-64 sm:w-72 sm:h-72',
  xl: 'w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96',
};

export interface KisanMitraProps {
  /** Current behavioural pose of the character. */
  state?: KisanMitraState;
  /** Preset size or custom Tailwind sizing via className. */
  size?: KisanMitraSize;
  /** Whether to render the subtle floating ground shadow beneath the character. */
  showShadow?: boolean;
  /** Accessible alt description override. */
  alt?: string;
  /** Additional wrapper classes. */
  className?: string;
}

/**
 * Animated illustrated spokesperson component for FasalKart.
 * Renders aligned transparent WebP poses with slow breathing, natural blinking,
 * speech mouth cadence, subtle floating shadow, and 200ms pose crossfades.
 */
export function KisanMitra({
  state = 'idle',
  size = 'lg',
  showShadow = true,
  alt,
  className,
}: KisanMitraProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mouthOpen, setMouthOpen] = useState(true);
  const [isBlinking, setIsBlinking] = useState(false);

  // Preload all pose assets once so pose transitions never flicker
  useEffect(() => {
    for (const src of ALL_PRELOAD_SRCS) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  // Natural speech cadence while speaking (alternates mouth open / closed)
  useEffect(() => {
    if (state !== 'speaking' || shouldReduceMotion) {
      setMouthOpen(true);
      return;
    }

    let timeoutId: number;
    let open = true;
    const step = () => {
      open = !open;
      setMouthOpen(open);
      // Natural slightly randomized lip-sync cadence (120-220ms)
      const delay = 120 + Math.random() * 100;
      timeoutId = window.setTimeout(step, delay);
    };

    timeoutId = window.setTimeout(step, 140);
    return () => window.clearTimeout(timeoutId);
  }, [state, shouldReduceMotion]);

  // Natural periodic eye blink in idle state
  useEffect(() => {
    if (state !== 'idle' || shouldReduceMotion) {
      setIsBlinking(false);
      return;
    }

    let outerTimer: number;
    let innerTimer: number;
    let secondTimer: number;

    const scheduleBlink = () => {
      const interval = 3400 + Math.random() * 2200;
      outerTimer = window.setTimeout(() => {
        setIsBlinking(true);
        innerTimer = window.setTimeout(() => {
          setIsBlinking(false);
          // Occasional natural double blink
          if (Math.random() < 0.2) {
            secondTimer = window.setTimeout(() => {
              setIsBlinking(true);
              innerTimer = window.setTimeout(() => {
                setIsBlinking(false);
                scheduleBlink();
              }, 125);
            }, 150);
          } else {
            scheduleBlink();
          }
        }, 135);
      }, interval);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(outerTimer);
      window.clearTimeout(innerTimer);
      window.clearTimeout(secondTimer);
    };
  }, [state, shouldReduceMotion]);

  const activePoseKey: PoseKey = (() => {
    switch (state) {
      case 'greeting':
        return 'greeting';
      case 'listening':
        return 'listening';
      case 'thinking':
        return 'thinking';
      case 'pointing':
        return 'pointing';
      case 'speaking':
        return mouthOpen ? 'talkingOpen' : 'talkingClosed';
      case 'idle':
      default:
        return isBlinking ? 'idleBlink' : 'idle';
    }
  })();

  const activeSrc = KISAN_MITRA_POSE_ASSETS[activePoseKey];
  const isMicroFrame =
    activePoseKey === 'idleBlink' ||
    (state === 'speaking' &&
      (activePoseKey === 'talkingOpen' || activePoseKey === 'talkingClosed'));

  const fadeDuration = shouldReduceMotion ? 0 : isMicroFrame ? 0.06 : 0.2;

  return (
    <div
      className={cn(
        'relative inline-flex flex-col items-center justify-end select-none',
        SIZE_CLASSES[size],
        className
      )}
    >
      {/* Breathing character container (1-2% gentle scale, no bounce) */}
      <motion.div
        className="relative w-full h-full z-10 origin-bottom"
        animate={
          shouldReduceMotion
            ? undefined
            : {
                scale: [1, 1.016, 1],
              }
        }
        transition={
          shouldReduceMotion
            ? undefined
            : {
                duration: 4.6,
                ease: 'easeInOut',
                repeat: Infinity,
              }
        }
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={activePoseKey}
            src={activeSrc}
            alt={alt ?? `${ASSISTANT_NAME} — ${state}`}
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: fadeDuration,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 w-full h-full object-contain object-bottom pointer-events-none"
          />
        </AnimatePresence>
      </motion.div>

      {/* Subtle floating shadow synced softly to breathing */}
      {showShadow && (
        <motion.div
          aria-hidden="true"
          className="w-[56%] h-3 -mt-1.5 rounded-full bg-forest-900/20 blur-[6px] pointer-events-none z-0"
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  scaleX: [1, 0.95, 1],
                  opacity: [0.34, 0.24, 0.34],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 4.6,
                  ease: 'easeInOut',
                  repeat: Infinity,
                }
          }
        />
      )}
    </div>
  );
}
