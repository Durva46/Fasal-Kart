import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn';
import { useLowDataMode } from '../../hooks/useLowDataMode';
import { ASSISTANT_NAME, type KisanMitraState } from './constants';

import avatarImg from '../../assets/assistant/avatar.webp';

export const ASSISTANT_AVATAR_SRC = avatarImg;

type PoseKey =
  | 'idle'
  | 'idleBlink'
  | 'greeting'
  | 'talkingOpen'
  | 'talkingClosed'
  | 'listening'
  | 'thinking'
  | 'pointing';

type PoseAssetMap = Record<PoseKey, string>;

let cachedPoseAssets: PoseAssetMap | null = null;
let poseLoadPromise: Promise<PoseAssetMap> | null = null;

async function loadFullPoseAssets(): Promise<PoseAssetMap> {
  if (cachedPoseAssets) return cachedPoseAssets;
  if (poseLoadPromise) return poseLoadPromise;

  poseLoadPromise = Promise.all([
    import('../../assets/assistant/idle.webp'),
    import('../../assets/assistant/idle-blink.webp'),
    import('../../assets/assistant/greeting.webp'),
    import('../../assets/assistant/talking-open.webp'),
    import('../../assets/assistant/talking-closed.webp'),
    import('../../assets/assistant/listening.webp'),
    import('../../assets/assistant/thinking.webp'),
    import('../../assets/assistant/pointing.webp'),
  ]).then(
    ([
      idle,
      idleBlink,
      greeting,
      talkingOpen,
      talkingClosed,
      listening,
      thinking,
      pointing,
    ]) => {
      cachedPoseAssets = {
        idle: idle.default,
        idleBlink: idleBlink.default,
        greeting: greeting.default,
        talkingOpen: talkingOpen.default,
        talkingClosed: talkingClosed.default,
        listening: listening.default,
        thinking: thinking.default,
        pointing: pointing.default,
      };
      // Warm browser image cache for instant pose swapping
      for (const src of Object.values(cachedPoseAssets)) {
        const img = new Image();
        img.src = src;
      }
      return cachedPoseAssets;
    }
  );

  return poseLoadPromise;
}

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
 * In Low Data Mode, avoids downloading the 8 large pose WebPs and renders
 * the compact avatar.webp badge instead while keeping chat and voice active.
 */
export function KisanMitra({
  state = 'idle',
  size = 'lg',
  showShadow = true,
  alt,
  className,
}: KisanMitraProps) {
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();

  const [poseAssets, setPoseAssets] = useState<PoseAssetMap | null>(
    () => (isLowData ? null : cachedPoseAssets)
  );
  const [mouthOpen, setMouthOpen] = useState(true);
  const [isBlinking, setIsBlinking] = useState(false);

  // Only fetch large pose assets when Low Data Mode is off
  useEffect(() => {
    if (isLowData) return;
    let active = true;
    loadFullPoseAssets().then((assets) => {
      if (active) setPoseAssets(assets);
    });
    return () => {
      active = false;
    };
  }, [isLowData]);

  // Natural slightly randomized lip-sync cadence (120-220ms) while speaking
  useEffect(() => {
    if (isLowData || state !== 'speaking' || shouldReduceMotion) {
      setMouthOpen(true);
      return;
    }

    let timeoutId: number;
    let open = true;
    const step = () => {
      open = !open;
      setMouthOpen(open);
      const delay = 120 + Math.random() * 100;
      timeoutId = window.setTimeout(step, delay);
    };

    timeoutId = window.setTimeout(step, 140);
    return () => window.clearTimeout(timeoutId);
  }, [isLowData, state, shouldReduceMotion]);

  // Natural periodic eye blink in idle state
  useEffect(() => {
    if (isLowData || state !== 'idle' || shouldReduceMotion) {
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
  }, [isLowData, state, shouldReduceMotion]);

  // Lightweight avatar fallback in Low Data Mode or before full poses finish loading
  if (isLowData || !poseAssets) {
    return (
      <div
        className={cn(
          'relative inline-flex flex-col items-center justify-center select-none',
          SIZE_CLASSES[size],
          className
        )}
      >
        <div className="w-[72%] h-[72%] rounded-full bg-ivory-50 ring-2 ring-forest-900/80 ring-offset-2 ring-offset-ivory-50 overflow-hidden shadow-sm">
          <img
            src={avatarImg}
            alt={alt ?? `${ASSISTANT_NAME} — ${state}`}
            draggable={false}
            className="w-full h-full object-cover object-top"
          />
        </div>
      </div>
    );
  }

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

  const activeSrc = poseAssets[activePoseKey];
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
