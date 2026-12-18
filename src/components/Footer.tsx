import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CREATOR_DATA } from '../data/creator';

/**
 * Focused Forest 900 footer for the Techathon Citizen Service Navigator branch.
 */
export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-forest-900 text-ivory-50 py-10 border-t border-ivory-50/10">
      <div className="editorial-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <Link to="/" className="font-display text-2xl text-ivory-50">
            FasalKart
          </Link>
          <p className="text-xs text-sage-300 max-w-md leading-relaxed">
            {t('navigator.footerNote')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-ivory-50/85">
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-ochre-400">
            {t('nav.serviceNavigator')}
          </Link>
          <Link to="/audit" className="min-h-[44px] inline-flex items-center hover:text-ochre-400">
            {t('nav.auditTrail')}
          </Link>
          <Link to="/settings" className="min-h-[44px] inline-flex items-center hover:text-ochre-400">
            {t('dashboard.settings')}
          </Link>
          <span className="text-sage-300/80">
            Built by {CREATOR_DATA.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
