import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Home, Store, Compass } from 'lucide-react';
import { PageTransition, Card, Button, Badge } from '../components';

/**
 * Animated SVG Lost Scarecrow scratching his head while a crow checks an upside-down map.
 */
function LostScarecrowSvg() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative w-64 h-56 mx-auto mb-4 select-none">
      <svg viewBox="0 0 260 220" className="w-full h-full" fill="none" aria-hidden="true">
        {/* Background Cream Halo & Ground */}
        <circle cx="130" cy="110" r="88" fill="#FFF8E7" />
        <ellipse cx="130" cy="196" rx="84" ry="12" fill="#5D4037" fillOpacity="0.18" />

        {/* Wooden Post */}
        <rect x="124" y="96" width="12" height="100" rx="5" fill="#5D4037" />
        <rect x="70" y="106" width="120" height="10" rx="5" fill="#795548" />

        {/* Shrugging Hay Tufts (Left & Right Arms) */}
        <motion.g
          style={{ originX: '76px', originY: '111px' }}
          animate={shouldReduceMotion ? {} : { rotate: [-8, 10, -8] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M72 111L52 104M72 111L50 114M72 111L56 122" stroke="#F9A825" strokeWidth="3.5" strokeLinecap="round" />
        </motion.g>
        <motion.g
          style={{ originX: '184px', originY: '111px' }}
          animate={shouldReduceMotion ? {} : { rotate: [8, -10, 8] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M188 111L208 102M188 111L210 112M188 111L204 121" stroke="#F9A825" strokeWidth="3.5" strokeLinecap="round" />
        </motion.g>

        {/* Scarecrow Patchwork Shirt */}
        <path d="M104 104H156L162 158H98L104 104Z" fill="#4CAF50" />
        <rect x="114" y="122" width="14" height="14" rx="3" fill="#F9A825" fillOpacity="0.85" />
        <path d="M100 158L106 168L114 158L124 168L134 158L144 168L154 158L160 166" stroke="#F9A825" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Tilting Head & Straw Hat */}
        <motion.g
          style={{ originX: '130px', originY: '96px' }}
          animate={shouldReduceMotion ? {} : { rotate: [-6, 7, -6] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Burlap Head */}
          <circle cx="130" cy="76" r="24" fill="#F3D9A4" stroke="#5D4037" strokeWidth="2.5" />

          {/* Confused Googly Eyes */}
          <circle cx="121" cy="74" r="5" fill="#FFFFFF" stroke="#5D4037" strokeWidth="1.5" />
          <circle cx="139" cy="74" r="5" fill="#FFFFFF" stroke="#5D4037" strokeWidth="1.5" />
          <motion.circle
            cx="121"
            cy="74"
            r="2.2"
            fill="#3E2723"
            animate={shouldReduceMotion ? {} : { cx: [119, 123, 121] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="139"
            cy="74"
            r="2.2"
            fill="#3E2723"
            animate={shouldReduceMotion ? {} : { cx: [141, 137, 139] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Squiggly Confused Mouth */}
          <path d="M122 87Q126 83 130 87T138 87" stroke="#5D4037" strokeWidth="2.4" strokeLinecap="round" />

          {/* Floppy Straw Hat */}
          <ellipse cx="130" cy="56" rx="38" ry="8" fill="#F9A825" stroke="#5D4037" strokeWidth="2" />
          <path d="M108 55L114 31H146L152 55H108Z" fill="#FBC02D" stroke="#5D4037" strokeWidth="2" />
          <rect x="111" y="47" width="38" height="6" rx="2" fill="#1B5E20" />
        </motion.g>

        {/* Floating Question Marks */}
        <motion.text
          x="78"
          y="46"
          fill="#1B5E20"
          fontSize="22"
          fontWeight="800"
          fontFamily="Poppins, sans-serif"
          animate={shouldReduceMotion ? {} : { y: [46, 36, 46], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          ?
        </motion.text>
        <motion.text
          x="174"
          y="42"
          fill="#F57F17"
          fontSize="20"
          fontWeight="800"
          fontFamily="Poppins, sans-serif"
          animate={shouldReduceMotion ? {} : { y: [42, 32, 42], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.4, delay: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          ?
        </motion.text>

        {/* Friendly Little Crow Perched on Shoulder Holding Map */}
        <motion.g
          animate={shouldReduceMotion ? {} : { y: [0, -3, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="182" cy="96" rx="11" ry="8" fill="#263238" />
          <circle cx="176" cy="87" r="6" fill="#263238" />
          <path d="M170 87L163 89L170 91Z" fill="#F9A825" />
          <circle cx="175" cy="86" r="1.4" fill="#FFFFFF" />
          {/* Tiny Map */}
          <rect x="184" y="88" width="14" height="10" rx="1.5" fill="#FFF8E7" stroke="#5D4037" strokeWidth="1.2" transform="rotate(-10 184 88)" />
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * 404 Not Found page featuring an animated lost scarecrow.
 */
export function NotFound() {
  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <Card padding="lg" className="text-center shadow-soft-lg space-y-5">
          <LostScarecrowSvg />

          <Badge variant="gold" icon={<Compass className="w-3.5 h-3.5" />}>
            Error 404 · Wrong Furrow
          </Badge>

          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-deep">
            Even Our Scarecrow Is Lost Here!
          </h1>

          <p className="text-base text-soil/80 max-w-md mx-auto leading-relaxed">
            Looks like this field hasn&apos;t been sown yet. Let&apos;s guide
            you back to fresh seeds, mandi rates, or the home page.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link to="/" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<Home className="w-5 h-5" />}
              >
                Back to Home
              </Button>
            </Link>
            <Link to="/marketplace" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                fullWidth
                leftIcon={<Store className="w-5 h-5" />}
              >
                Browse Marketplace
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}

export default NotFound;
