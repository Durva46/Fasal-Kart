import { useTranslation } from 'react-i18next';
import { RangeSlider } from '../ui/RangeSlider';
import { Checkbox } from '../ui/Checkbox';
import { Tag } from '../ui/Tag';
import { Button } from '../ui/Button';
import { Label } from '../ui/Typography';

interface MarketplaceFilterPanelProps {
  maxPrice: number;
  onChangeMaxPrice: (val: number) => void;
  minRating: number;
  onChangeMinRating: (val: number) => void;
  inStockOnly: boolean;
  onChangeInStockOnly: (checked: boolean) => void;
  onReset: () => void;
  onCloseMobile?: () => void;
  isMobile?: boolean;
}

const RATING_OPTIONS = [
  { value: 0, labelKey: 'common.all' },
  { value: 4.8, staticLabel: '4.8+' },
  { value: 4.5, staticLabel: '4.5+' },
  { value: 4.0, staticLabel: '4.0+' },
];

/**
 * Shared editorial filter controls for desktop sidebar and mobile side drawer.
 */
export function MarketplaceFilterPanel({
  maxPrice,
  onChangeMaxPrice,
  minRating,
  onChangeMinRating,
  inStockOnly,
  onChangeInStockOnly,
  onReset,
  onCloseMobile,
  isMobile = false,
}: MarketplaceFilterPanelProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      {/* Price Range */}
      <div className="pb-6 border-b border-ink-900/12">
        <RangeSlider
          label={t('marketplace.maxPrice')}
          min={200}
          max={13000}
          step={100}
          value={maxPrice}
          onChange={onChangeMaxPrice}
          formatValue={(v) => `₹${v.toLocaleString('en-IN')}`}
        />
      </div>

      {/* Minimum Rating */}
      <div className="pb-6 border-b border-ink-900/12 space-y-3">
        <Label>{t('marketplace.minRating')}</Label>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((opt) => (
            <Tag
              key={opt.value}
              active={minRating === opt.value}
              onClick={() => onChangeMinRating(opt.value)}
            >
              {opt.labelKey ? t(opt.labelKey) : opt.staticLabel}
            </Tag>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="pb-6 border-b border-ink-900/12 space-y-3">
        <Label>{t('marketplace.availability')}</Label>
        <Checkbox
          label={t('common.inStockOnly')}
          description={t('marketplace.inStockDesc')}
          checked={inStockOnly}
          onChange={onChangeInStockOnly}
        />
      </div>

      {/* Actions */}
      <div className="space-y-3">
        {isMobile && onCloseMobile && (
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={onCloseMobile}
          >
            {t('marketplace.applyFilters')}
          </Button>
        )}
        <Button variant="text" arrow="none" onClick={onReset}>
          {t('common.resetFilters')}
        </Button>
      </div>
    </div>
  );
}
