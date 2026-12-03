import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
  animate,
} from 'framer-motion';
import {
  ShoppingBag,
  Wheat,
  Users,
  Package,
  Store,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

const HEADLINE_WORDS = [
  { text: 'Grow', accent: false },
  { text: 'Smarter.', accent: false },
  { text: 'Sell', accent: true },
  { text: 'Better.', accent: true },
];

const STATS = [
  {
    target: 10000,
    suffix: '+',
    labelKey: 'hero.farmers',
    icon: Users,
    iconColor: 'text-deep',
    bgTint: 'bg-deep/10',
  },
  {
    target: 500,
    suffix: '+',
    labelKey: 'hero.products',
    icon: Package,
    iconColor: 'text-fresh-dark',
    bgTint: 'bg-fresh/15',
  },
  {
    target: 50,
    suffix: '+',
    labelKey: 'hero.mandis',
    icon: Store,
    iconColor: 'text-harvest-dark',
    bgTint: 'bg-harvest/20',
  },
];

const FLOATING_LEAVES = [
  { left: '8%', top: '18%', size: 22, delay: 0, dur: 9, driftX: 28, rotate: 24 },
  { left: '22%', top: '34%', size: 16, delay: 1.5, dur: 11, driftX: -22, rotate: -30 },
  { left: '74%', top: '16%', size: 20, delay: 0.8, dur: 10, driftX: 24, rotate: 20 },
  { left: '86%', top: '28%', size: 18, delay: 2.2, dur: 12, driftX: -26, rotate: -25 },
  { left: '48%', top: '12%', size: 15, delay: 1.1, dur: 9.5, driftX: 18, rotate: 18 },
  { left: '62%', top: '38%', size: 21, delay: 2.8, dur: 11.5, driftX: -20, rotate: -18 },
];

const CLOUDS = [
  { top: '10%', width: 150, initialX: -180, dur: 52, opacity: 0.85, scale: 1 },
  { top: '18%', width: 190, initialX: 220, dur: 68, opacity: 0.72, scale: 1.15 },
  { top: '7%', width: 120, initialX: 640, dur: 44, opacity: 0.78, scale: 0.85 },
];

/**
 * Smooth 60fps number counter using Framer Motion animate().
 */
function AnimatedStatCounter({ target, suffix = '', label, icon: Icon, iconColor, bgTint }) {
  const [display, setDisplay] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(target);
      return;
    }
    const controls = animate(0, target, {
      duration: 1.8,
      delay: 0.35,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [target, shouldReduceMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.45 }}
      className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-md border border-white/80 shadow-soft"
    >
      <div
        className={`w-11 h-11 rounded-2xl ${bgTint} ${iconColor} flex items-center justify-center shrink-0`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-left">
        <div className="font-heading text-xl sm:text-2xl font-bold text-deep leading-none tabular-nums">
          {display.toLocaleString('en-IN')}
          <span className="text-harvest-dark">{suffix}</span>
        </div>
        <div className="text-xs sm:text-sm font-medium text-soil/80 mt-0.5">
          {label}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Lightweight organic SVG cloud.
 */
function CloudSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 200 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M36 66C19.4315 66 6 53.464 6 38C6 23.7574 17.4272 12.008 32.1642 10.2286C38.4979 3.92205 47.4608 0 57.5 0C72.7393 0 85.7294 9.01898 90.8926 21.7518C94.9371 19.3738 99.696 18 104.8 18C118.674 18 130.088 28.0819 131.809 41.1011C133.913 40.3883 136.171 40 138.5 40C150.374 40 160 49.402 160 61C160 62.7077 159.79 64.3679 159.394 65.9591C159.596 65.9862 159.798 66 160 66H36Z"
        fill="white"
      />
    </svg>
  );
}

/**
 * Delicate floating SVG leaf.
 */
function LeafSvg({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 4C12 4 5.5 8.5 4 16.5C3.7 18.1 4.9 19.5 6.5 19.3C14.5 18.2 19.5 12 20 4Z"
        fill="#4CAF50"
        fillOpacity="0.85"
      />
      <path
        d="M5 19C8.5 15 12.5 11.5 18 7"
        stroke="#1B5E20"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Animated SVG Tractor driving across the farmland ridge.
 */
function AnimatedTractor({ shouldReduceMotion }) {
  return (
    <motion.div
      aria-hidden="true"
      className="absolute bottom-[56px] sm:bottom-[72px] left-0 z-20 pointer-events-none will-change-transform"
      initial={{ x: '-14vw' }}
      animate={
        shouldReduceMotion
          ? { x: '68vw' }
          : { x: ['-14vw', '108vw'] }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              duration: 28,
              repeat: Infinity,
              ease: 'linear',
            }
      }
    >
      {/* Subtle engine bounce */}
      <motion.div
        animate={shouldReduceMotion ? {} : { y: [0, -1.5, 0] }}
        transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg
          width="96"
          height="64"
          viewBox="0 0 120 80"
          fill="none"
          className="w-20 h-14 sm:w-28 sm:h-[72px] drop-shadow-md"
        >
          {/* Exhaust puffs */}
          {!shouldReduceMotion && (
            <>
              <motion.circle
                cx="78"
                cy="14"
                r="4"
                fill="white"
                fillOpacity="0.65"
                animate={{ y: [-2, -16], x: [-2, -14], opacity: [0.65, 0], scale: [0.8, 1.8] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.circle
                cx="78"
                cy="14"
                r="3.2"
                fill="white"
                fillOpacity="0.55"
                animate={{ y: [-2, -14], x: [-2, -12], opacity: [0.55, 0], scale: [0.7, 1.5] }}
                transition={{ duration: 1.4, delay: 0.7, repeat: Infinity, ease: 'easeOut' }}
              />
            </>
          )}

          {/* Exhaust Pipe */}
          <rect x="75" y="18" width="4.5" height="18" rx="2" fill="#5D4037" />

          {/* Tractor Cab */}
          <path
            d="M28 20C28 17.7909 29.7909 16 32 16H54C56.2091 16 58 17.7909 58 20V44H28V20Z"
            fill="#1B5E20"
          />
          {/* Cab Window */}
          <rect x="33" y="21" width="20" height="16" rx="3" fill="#FFF8E7" fillOpacity="0.9" />
          {/* Cab Roof */}
          <rect x="25" y="13" width="36" height="5" rx="2.5" fill="#F9A825" />

          {/* Engine Hood */}
          <path
            d="M58 32H88C92.4183 32 96 35.5817 96 40V52H58V32Z"
            fill="#4CAF50"
          />
          {/* Gold Racing Stripe */}
          <rect x="58" y="38" width="35" height="4" rx="2" fill="#F9A825" />
          {/* Headlight */}
          <circle cx="95" cy="41" r="3" fill="#FFF8E1" />

          {/* Chassis Base */}
          <rect x="24" y="48" width="72" height="7" rx="3.5" fill="#3E2723" />

          {/* Big Rear Wheel */}
          <motion.g
            style={{ originX: '37px', originY: '56px' }}
            animate={shouldReduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="37" cy="56" r="16" fill="#2D2420" />
            <circle cx="37" cy="56" r="9.5" fill="#F9A825" />
            <circle cx="37" cy="56" r="4" fill="#5D4037" />
            <rect x="35.8" y="46.5" width="2.4" height="19" rx="1" fill="#5D4037" />
            <rect x="27.5" y="54.8" width="19" height="2.4" rx="1" fill="#5D4037" />
          </motion.g>

          {/* Front Wheel */}
          <motion.g
            style={{ originX: '84px', originY: '60px' }}
            animate={shouldReduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="84" cy="60" r="11" fill="#2D2420" />
            <circle cx="84" cy="60" r="6" fill="#F9A825" />
            <circle cx="84" cy="60" r="2.5" fill="#5D4037" />
            <rect x="83" y="54" width="2" height="12" rx="1" fill="#5D4037" />
            <rect x="78" y="59" width="12" height="2" rx="1" fill="#5D4037" />
          </motion.g>
        </svg>
      </motion.div>
    </motion.div>
  );
}

/**
 * Full-screen startup-grade Hero Section for FasalKart with 60fps parallax,
 * rising SVG sun, drifting clouds, floating leaves, and animated tractor.
 */
export function HeroSection({ onScrollNext }) {
  const { t } = useTranslation();
  const heroRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const headlineWords = [
    { text: t('hero.word1'), accent: false },
    { text: t('hero.word2'), accent: false },
    { text: t('hero.word3'), accent: true },
    { text: t('hero.word4'), accent: true },
  ].filter((w) => Boolean(w.text));

  // Scroll parallax
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Mouse pointer parallax (zero React re-renders)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 70, damping: 20 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 70, damping: 20 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawMouseX.set(nx);
    rawMouseY.set(ny);
  };

  const handleMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  // Scroll-linked transforms for depth layers
  const sunScrollY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const farHillScrollY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const midHillScrollY = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const frontFieldScrollY = useTransform(scrollYProgress, [0, 1], [0, 20]);
  const contentScrollY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  // Mouse-linked parallax offsets
  const sunMouseX = useTransform(smoothMouseX, [-1, 1], [-14, 14]);
  const farHillMouseX = useTransform(smoothMouseX, [-1, 1], [-12, 12]);
  const midHillMouseX = useTransform(smoothMouseX, [-1, 1], [-22, 22]);
  const frontFieldMouseX = useTransform(smoothMouseX, [-1, 1], [-34, 34]);
  const leafMouseX = useTransform(smoothMouseX, [-1, 1], [-18, 18]);
  const leafMouseY = useTransform(smoothMouseY, [-1, 1], [-12, 12]);

  const scrollToBelow = () => {
    if (onScrollNext) {
      onScrollNext();
      return;
    }
    const target = document.getElementById('after-hero');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[calc(100vh-68px)] w-full overflow-hidden flex flex-col justify-between pt-8 sm:pt-12 pb-8"
      style={{
        background:
          'linear-gradient(180deg, #D9EEF8 0%, #FFF2D6 45%, #FFE4A8 75%, #FFF8E7 100%)',
      }}
    >
      {/* Dawn-to-day atmospheric glow layer */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.75 }}
        animate={{ opacity: 0.25 }}
        transition={{ duration: 4.5, ease: 'easeOut' }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 75% 42%, rgba(249, 168, 37, 0.35), transparent 58%)',
        }}
      />

      {/* Rising SVG Sun */}
      <motion.div
        aria-hidden="true"
        style={{
          x: shouldReduceMotion ? 0 : sunMouseX,
          y: shouldReduceMotion ? 0 : sunScrollY,
        }}
        className="absolute right-[6%] sm:right-[11%] top-[8%] sm:top-[10%] pointer-events-none z-0 will-change-transform"
      >
        <motion.div
          initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: 90, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 2.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex items-center justify-center"
        >
          {/* Outer pulsing sun halo */}
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : { scale: [1, 1.09, 1], opacity: [0.4, 0.6, 0.4] }
            }
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-40 h-40 sm:w-56 sm:h-56 rounded-full bg-harvest/25"
          />
          {/* Sun SVG core & rays */}
          <svg
            viewBox="0 0 160 160"
            className="absolute w-28 h-28 sm:w-40 sm:h-40"
            fill="none"
          >
            <defs>
              <radialGradient id="fasalSunGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF59D" />
                <stop offset="65%" stopColor="#FBC02D" />
                <stop offset="100%" stopColor="#F9A825" />
              </radialGradient>
            </defs>
            <motion.g
              style={{ originX: '80px', originY: '80px' }}
              animate={shouldReduceMotion ? {} : { rotate: 360 }}
              transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={i}
                  x1="80"
                  y1="10"
                  x2="80"
                  y2="24"
                  stroke="#F9A825"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeOpacity="0.65"
                  transform={`rotate(${i * 30} 80 80)`}
                />
              ))}
            </motion.g>
            <circle cx="80" cy="80" r="44" fill="url(#fasalSunGrad)" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Drifting Clouds */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[45%] pointer-events-none overflow-hidden z-0"
      >
        {CLOUDS.map((cloud, idx) => (
          <motion.div
            key={idx}
            style={{ top: cloud.top, opacity: cloud.opacity, scale: cloud.scale }}
            initial={{ x: `${cloud.initialX}px` }}
            animate={
              shouldReduceMotion
                ? {}
                : { x: ['-220px', '110vw'] }
            }
            transition={{
              duration: cloud.dur,
              repeat: Infinity,
              ease: 'linear',
              delay: idx * -14,
            }}
            className="absolute will-change-transform"
          >
            <CloudSvg className="w-36 sm:w-48 h-auto drop-shadow-sm" />
          </motion.div>
        ))}
      </div>

      {/* Floating Leaves */}
      <motion.div
        aria-hidden="true"
        style={{
          x: shouldReduceMotion ? 0 : leafMouseX,
          y: shouldReduceMotion ? 0 : leafMouseY,
        }}
        className="absolute inset-0 pointer-events-none z-10 overflow-hidden will-change-transform"
      >
        {FLOATING_LEAVES.map((leaf, idx) => (
          <motion.div
            key={idx}
            style={{ left: leaf.left, top: leaf.top }}
            animate={
              shouldReduceMotion
                ? {}
                : {
                    y: [0, 26, -8, 0],
                    x: [0, leaf.driftX, -leaf.driftX * 0.4, 0],
                    rotate: [0, leaf.rotate, -leaf.rotate * 0.6, 0],
                  }
            }
            transition={{
              duration: leaf.dur,
              delay: leaf.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute will-change-transform"
          >
            <LeafSvg size={leaf.size} />
          </motion.div>
        ))}
      </motion.div>

      {/* Foreground Hero Content */}
      <motion.div
        style={{
          y: shouldReduceMotion ? 0 : contentScrollY,
          opacity: shouldReduceMotion ? 1 : contentOpacity,
        }}
        className="relative z-30 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-52 sm:pb-56"
      >
        <div className="max-w-3xl">
          {/* Eyebrow Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-5"
          >
            <Badge
              variant="cream"
              size="md"
              icon={<Sparkles className="w-4 h-4 text-harvest-dark" />}
              className="shadow-sm bg-white/85 backdrop-blur-sm border-harvest/30 text-deep font-semibold"
            >
              {t('hero.eyebrow')}
            </Badge>
          </motion.div>

          {/* Word-by-Word Reveal Headline */}
          <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl lg:text-[64px] font-extrabold tracking-tight leading-[1.12] text-deep flex flex-wrap gap-x-3 sm:gap-x-4 gap-y-1">
            {headlineWords.map((word, index) => (
              <span key={`${word.text}-${index}`} className="inline-block overflow-hidden pb-1">
                <motion.span
                  initial={
                    shouldReduceMotion
                      ? { y: 0, opacity: 1 }
                      : { y: '105%', opacity: 0 }
                  }
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.12 + index * 0.11,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={[
                    'inline-block will-change-transform',
                    word.accent
                      ? 'text-transparent bg-clip-text bg-gradient-to-r from-fresh-dark via-deep to-harvest-dark'
                      : 'text-deep',
                  ].join(' ')}
                >
                  {word.text}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.48 }}
            className="mt-5 text-base sm:text-lg md:text-xl text-soil/90 max-w-2xl leading-relaxed font-medium"
          >
            {t('hero.subtitle')}
          </motion.p>

          {/* Two Primary CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.6 }}
            className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4"
          >
            <Link to="/marketplace" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<ShoppingBag className="w-5 h-5" />}
              >
                {t('hero.shopInputs')}
              </Button>
            </Link>

            <Link to="/sell" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                leftIcon={<Wheat className="w-5 h-5" />}
              >
                {t('hero.sellCrop')}
              </Button>
            </Link>
          </motion.div>

          {/* Animated Stat Counters */}
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl">
            {STATS.map((stat) => (
              <AnimatedStatCounter
                key={stat.labelKey}
                {...stat}
                label={t(stat.labelKey)}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Layered Parallax Farm Landscape */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[230px] sm:h-[280px] pointer-events-none z-10 overflow-hidden"
      >
        {/* Layer 1: Far Distant Hills */}
        <motion.div
          style={{
            x: shouldReduceMotion ? 0 : farHillMouseX,
            y: shouldReduceMotion ? 0 : farHillScrollY,
          }}
          className="absolute inset-x-[-6%] bottom-[78px] sm:bottom-[96px] will-change-transform"
        >
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="w-full h-28 sm:h-36 block"
          >
            <path
              d="M0,96 C180,26 360,28 560,84 C760,138 960,22 1180,58 C1310,78 1390,62 1440,52 L1440,160 L0,160 Z"
              fill="#A9D9AC"
            />
          </svg>
        </motion.div>

        {/* Layer 2: Mid Rolling Hills + Farm Trees */}
        <motion.div
          style={{
            x: shouldReduceMotion ? 0 : midHillMouseX,
            y: shouldReduceMotion ? 0 : midHillScrollY,
          }}
          className="absolute inset-x-[-6%] bottom-[38px] sm:bottom-[48px] will-change-transform"
        >
          <svg
            viewBox="0 0 1440 150"
            preserveAspectRatio="none"
            className="w-full h-28 sm:h-36 block"
          >
            {/* Mid green hills */}
            <path
              d="M0,78 C240,118 420,24 720,66 C980,104 1190,34 1440,74 L1440,150 L0,150 Z"
              fill="#4CAF50"
            />
            {/* Small farm tree cluster on left */}
            <g transform="translate(150, 38)">
              <rect x="11" y="24" width="4" height="16" rx="2" fill="#5D4037" />
              <circle cx="13" cy="18" r="13" fill="#2E7D32" />
              <circle cx="24" cy="22" r="9" fill="#388E3C" />
            </g>
            {/* Farm barn & trees on right */}
            <g transform="translate(1130, 32)">
              <rect x="0" y="16" width="34" height="22" rx="3" fill="#FFF8E7" />
              <path d="M-4 18 L17 2 L38 18 Z" fill="#5D4037" />
              <rect x="12" y="24" width="10" height="14" rx="1.5" fill="#F9A825" />
              <rect x="48" y="22" width="4" height="16" rx="2" fill="#5D4037" />
              <circle cx="50" cy="16" r="12" fill="#1B5E20" />
            </g>
          </svg>
        </motion.div>

        {/* Tractor driving slowly across the mid ridge */}
        <AnimatedTractor shouldReduceMotion={shouldReduceMotion} />

        {/* Layer 3: Foreground Field Rows & Soil Furrows */}
        <motion.div
          style={{
            x: shouldReduceMotion ? 0 : frontFieldMouseX,
            y: shouldReduceMotion ? 0 : frontFieldScrollY,
          }}
          className="absolute inset-x-[-6%] bottom-0 will-change-transform"
        >
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-24 sm:h-28 block"
          >
            {/* Base deep green foreground */}
            <path
              d="M0,42 C320,12 640,68 980,32 C1200,10 1350,28 1440,36 L1440,120 L0,120 Z"
              fill="#1B5E20"
            />
            {/* Curved field crop rows */}
            <path
              d="M0,74 C360,42 740,94 1140,56 C1280,44 1370,50 1440,58 L1440,120 L0,120 Z"
              fill="#2E7D32"
              opacity="0.7"
            />
            <path
              d="M0,96 C400,72 820,112 1240,82 C1340,76 1400,82 1440,86 L1440,120 L0,120 Z"
              fill="#5D4037"
              opacity="0.55"
            />
            {/* Golden crop row highlights */}
            <path
              d="M0,62 C340,30 700,82 1080,46 C1240,32 1350,40 1440,48"
              stroke="#F9A825"
              strokeWidth="2.5"
              strokeDasharray="10 14"
              strokeLinecap="round"
              opacity="0.6"
              fill="none"
            />
          </svg>
        </motion.div>
      </div>

      {/* Scroll-Down Indicator with Bouncing Arrow */}
      <div className="relative z-30 flex justify-center mt-auto">
        <button
          type="button"
          onClick={scrollToBelow}
          aria-label="Scroll down to explore FasalKart"
          className="group min-h-[44px] px-5 py-2 rounded-full bg-white/90 hover:bg-white text-deep font-heading text-xs sm:text-sm font-semibold shadow-soft border border-white inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <span>{t('hero.explore')}</span>
          <motion.span
            animate={shouldReduceMotion ? {} : { y: [0, 5, 0] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="inline-flex text-fresh-dark"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}

export default HeroSection;
