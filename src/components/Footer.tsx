import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { CREATOR_DATA } from '../data/creator';
import { Label } from './ui/Typography';

const LINK_COLUMNS = [
  {
    headingKey: 'footer.colMarketplace',
    links: [
      { labelKey: 'footer.linkAllInputs', to: '/marketplace' },
      { labelKey: 'footer.linkMarketPrices', to: '/market-prices' },
      { labelKey: 'footer.linkSellProduce', to: '/sell' },
    ],
  },
  {
    headingKey: 'footer.colAdvisory',
    links: [
      { labelKey: 'footer.linkRegionalWeather', to: '/weather' },
      { labelKey: 'footer.linkCropCalendar', to: '/advisory' },
      { labelKey: 'footer.linkAbout', to: '/about' },
    ],
  },
  {
    headingKey: 'footer.colSupport',
    links: [
      { labelKey: 'footer.linkSignIn', to: '/sign-in' },
      { staticLabel: 'Kisan Desk · 1800-123-4567', to: '/about' },
      { staticLabel: 'namaste@fasalkart.in', to: '/about' },
    ],
  },
];

/**
 * Editorial Forest 900 footer with large Fraunces wordmark, link columns,
 * newsletter subscription input, 1px hairline divider, and legal links.
 */
export function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-forest-900 text-ivory-50 pt-section-sm lg:pt-section-lg pb-10">
      <div className="editorial-container space-y-16 lg:space-y-24">
        {/* Top Row: Large Wordmark & Newsletter */}
        <div className="editorial-grid gap-y-12 items-end">
          <div className="col-span-12 lg:col-span-7 space-y-5">
            <Link
              to="/"
              className="inline-block font-display text-5xl sm:text-7xl lg:text-[92px] leading-none tracking-tight text-ivory-50"
            >
              FasalKart
            </Link>
            <p className="max-w-md text-sm text-sage-300 leading-[1.6]">
              {t('footer.tagline')}
            </p>
          </div>

          <div className="col-span-12 lg:col-span-5 space-y-4">
            <Label className="text-sage-300">{t('footer.newsletterLabel')}</Label>
            <form onSubmit={handleNewsletter} className="space-y-3">
              <div className="flex items-center border-b border-ivory-50/25 focus-within:border-ochre-500 transition-colors duration-500 pb-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder={t('footer.emailPlaceholder')}
                  aria-label="Email address for weekly mandi dispatch"
                  className="w-full bg-transparent text-sm text-ivory-50 placeholder:text-sage-300/80 focus:outline-none py-2"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="min-h-[40px] px-4 rounded-pill bg-ivory-50 text-forest-900 hover:bg-sage-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-300 shrink-0 cursor-pointer"
                >
                  <span>{t('footer.subscribe')}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              {subscribed && (
                <p className="text-xs text-ochre-500" role="status">
                  {t('footer.subscribed')}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Link Columns */}
        <div className="pt-12 border-t border-ivory-50/15 editorial-grid gap-y-10">
          {LINK_COLUMNS.map((col) => (
            <div
              key={col.headingKey}
              className="col-span-6 sm:col-span-4 space-y-4"
            >
              <Label className="text-sage-300">{t(col.headingKey)}</Label>
              <ul className="space-y-2.5">
                {col.links.map((item) => {
                  const text =
                    'labelKey' in item && item.labelKey
                      ? t(item.labelKey)
                      : item.staticLabel;
                  return (
                    <li key={item.labelKey || item.staticLabel}>
                      <Link
                        to={item.to}
                        className="text-sm text-ivory-50/85 hover:text-ochre-500 transition-colors duration-300 inline-block py-0.5"
                      >
                        {text}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Thin Divider & Legal Links */}
        <div className="pt-8 border-t border-ivory-50/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-sage-300/80">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>© {new Date().getFullYear()} FasalKart. {t('footer.rights')}</p>
            <span aria-hidden="true" className="text-ivory-50/25 hidden sm:inline">
              ·
            </span>
            <Link
              to="/about"
              className="text-ivory-50/90 hover:text-ochre-500 underline underline-offset-4 decoration-ivory-50/25 transition-colors"
            >
              {t('footer.creatorCredit', { name: CREATOR_DATA.name })}
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/about" className="hover:text-ivory-50 transition-colors">
              {t('footer.privacy')}
            </Link>
            <Link to="/about" className="hover:text-ivory-50 transition-colors">
              {t('footer.terms')}
            </Link>
            <Link to="/about" className="hover:text-ivory-50 transition-colors">
              {t('footer.compliance')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
