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
  { value: 0, label: 'All' },
  { value: 4.8, label: '4.8+' },
  { value: 4.5, label: '4.5+' },
  { value: 4.0, label: '4.0+' },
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
  return (
    <div className="space-y-8">
      {/* Price Range */}
      <div className="pb-6 border-b border-ink-900/12">
        <RangeSlider
          label="Maximum Price"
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
        <Label>Minimum Rating</Label>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((opt) => (
            <Tag
              key={opt.value}
              active={minRating === opt.value}
              onClick={() => onChangeMinRating(opt.value)}
            >
              {opt.label}
            </Tag>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="pb-6 border-b border-ink-900/12 space-y-3">
        <Label>Availability</Label>
        <Checkbox
          label="In stock only"
          description="Hide temporarily unavailable listings"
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
            Apply Filters
          </Button>
        )}
        <Button variant="text" arrow="none" onClick={onReset}>
          Reset all filters
        </Button>
      </div>
    </div>
  );
}
