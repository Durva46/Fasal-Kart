import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  PhoneCall,
  Mail,
  MapPin,
  ShieldCheck,
  Sprout,
  HeartHandshake,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../hooks/useLanguage';

const WHEAT_STALKS = [
  { x: 60, h: 46, delay: 0, dur: 3.4 },
  { x: 115, h: 54, delay: 0.4, dur: 3.8 },
  { x: 175, h: 42, delay: 0.2, dur: 3.2 },
  { x: 245, h: 58, delay: 0.7, dur: 4.0 },
  { x: 320, h: 48, delay: 0.3, dur: 3.5 },
  { x: 405, h: 56, delay: 0.8, dur: 3.7 },
  { x: 485, h: 44, delay: 0.1, dur: 3.3 },
  { x: 565, h: 54, delay: 0.6, dur: 3.9 },
  { x: 650, h: 48, delay: 0.25, dur: 3.6 },
  { x: 735, h: 58, delay: 0.5, dur: 4.1 },
  { x: 820, h: 45, delay: 0.15, dur: 3.4 },
  { x: 905, h: 55, delay: 0.75, dur: 3.8 },
  { x: 990, h: 46, delay: 0.35, dur: 3.5 },
  { x: 1075, h: 56, delay: 0.6, dur: 3.9 },
  { x: 1160, h: 44, delay: 0.2, dur: 3.3 },
  { x: 1245, h: 54, delay: 0.85, dur: 3.7 },
  { x: 1330, h: 48, delay: 0.4, dur: 3.5 },
];

/**
 * Animated wheat-field SVG border gently swaying along the top of the footer.
 */
function AnimatedWheatBorder() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden leading-none select-none pointer-events-none"
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="w-full h-16 sm:h-24 block"
      >
        {/* Back rolling green hill */}
        <path
          d="M0,72 Q240,42 480,68 T960,62 T1440,70 L1440,100 L0,100 Z"
          fill="#2E7D32"
          opacity="0.22"
        />

        {/* Swaying wheat stalks */}
        {WHEAT_STALKS.map((stalk, index) => {
          const baseY = 82;
          const topY = baseY - stalk.h;
          return (
            <motion.g
              key={index}
              style={{ originX: `${stalk.x}px`, originY: `${baseY}px` }}
              animate={shouldReduceMotion ? {} : { rotate: [-3.5, 4, -3.5] }}
              transition={{
                duration: stalk.dur,
                delay: stalk.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              {/* Stalk stem */}
              <path
                d={`M${stalk.x},${baseY} Q${stalk.x + 2},${(baseY + topY) / 2} ${stalk.x},${topY}`}
                stroke="#4CAF50"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Side leaves */}
              <path
                d={`M${stalk.x},${baseY - 12} Q${stalk.x - 10},${baseY - 22} ${stalk.x - 14},${baseY - 16}`}
                stroke="#4CAF50"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M${stalk.x},${baseY - 18} Q${stalk.x + 10},${baseY - 28} ${stalk.x + 14},${baseY - 22}`}
                stroke="#2E7D32"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Golden wheat head grains */}
              <ellipse
                cx={stalk.x - 3}
                cy={topY + 4}
                rx="2.6"
                ry="4.8"
                transform={`rotate(-22 ${stalk.x - 3} ${topY + 4})`}
                fill="#F9A825"
              />
              <ellipse
                cx={stalk.x + 3}
                cy={topY + 6}
                rx="2.6"
                ry="4.8"
                transform={`rotate(22 ${stalk.x + 3} ${topY + 6})`}
                fill="#FBC02D"
              />
              <ellipse
                cx={stalk.x - 3}
                cy={topY + 12}
                rx="2.5"
                ry="4.4"
                transform={`rotate(-20 ${stalk.x - 3} ${topY + 12})`}
                fill="#F9A825"
              />
              <ellipse
                cx={stalk.x + 3}
                cy={topY + 14}
                rx="2.5"
                ry="4.4"
                transform={`rotate(20 ${stalk.x + 3} ${topY + 14})`}
                fill="#FBC02D"
              />
              <ellipse
                cx={stalk.x}
                cy={topY - 1}
                rx="2.2"
                ry="4.2"
                fill="#F9A825"
              />
            </motion.g>
          );
        })}

        {/* Foreground rich deep-green & soil ridge transitioning into footer */}
        <path
          d="M0,78 Q360,96 720,76 T1440,80 L1440,100 L0,100 Z"
          fill="#1B5E20"
        />
      </svg>
    </div>
  );
}

/**
 * Shared site footer with animated wheat-field border, navigation links, and farmer support contact.
 */
export function Footer() {
  const { t } = useLanguage();

  const platformLinks = [
    { to: '/', label: t.home },
    { to: '/marketplace', label: t.marketplace },
    { to: '/mandi-rates', label: t.mandiRates },
    { to: '/weather', label: t.weather },
    { to: '/advisory', label: t.advisory },
    { to: '/dashboard', label: t.dashboard },
  ];

  const farmerLinks = [
    { to: '/marketplace', label: 'Certified Seeds & Inputs' },
    { to: '/mandi-rates', label: 'Daily APMC Price Index' },
    { to: '/advisory', label: 'Soil & Crop Advisory' },
    { to: '/dashboard', label: 'Farmer Payout Tracker' },
  ];

  return (
    <footer className="mt-16">
      <AnimatedWheatBorder />

      <div className="bg-deep text-cream-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="space-y-4">
              <div className="inline-block bg-cream rounded-2xl px-3.5 py-2 shadow-soft">
                <BrandLogo />
              </div>
              <p className="text-sm text-deep-100/90 leading-relaxed">
                Empowering Indian farmers with transparent mandi prices, trusted
                farm inputs, hyperlocal weather, and direct harvest trade.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-harvest-100">
                  <ShieldCheck className="w-3.5 h-3.5 text-harvest" />
                  Verified Farms
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-deep-100">
                  <HeartHandshake className="w-3.5 h-3.5 text-fresh-light" />
                  Zero Middlemen
                </span>
              </div>
            </div>

            {/* Explore Links */}
            <div>
              <h3 className="font-heading text-base font-semibold text-white mb-4 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-harvest" />
                Explore FasalKart
              </h3>
              <ul className="space-y-2.5">
                {platformLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-deep-100/85 hover:text-harvest transition-colors inline-flex items-center py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Farmer Services */}
            <div>
              <h3 className="font-heading text-base font-semibold text-white mb-4">
                Farmer Services
              </h3>
              <ul className="space-y-2.5">
                {farmerLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-deep-100/85 hover:text-harvest transition-colors inline-flex items-center py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Column */}
            <div>
              <h3 className="font-heading text-base font-semibold text-white mb-4">
                Kisan Support
              </h3>
              <ul className="space-y-3 text-sm text-deep-100/90">
                <li className="flex items-start gap-3">
                  <PhoneCall className="w-4 h-4 text-harvest mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-white">1800-123-4567</p>
                    <p className="text-xs text-deep-100/75">
                      Toll-Free · 6 AM – 10 PM Daily
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-harvest mt-0.5 shrink-0" />
                  <a
                    href="mailto:namaste@fasalkart.in"
                    className="hover:text-harvest transition-colors"
                  >
                    namaste@fasalkart.in
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-harvest mt-0.5 shrink-0" />
                  <span>
                    Kisan Seva Kendra, Pune · Nashik · Indore Agri-Corridor
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-deep-100/80">
            <p>
              © {new Date().getFullYear()} FasalKart AgriTech Prototype. Built for
              Indian farmers.
            </p>
            <p className="text-harvest-100/90 font-medium">{t.tagline}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
