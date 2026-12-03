import { Star, RotateCcw, Leaf } from 'lucide-react';
import { Button } from '../ui/Button';

const RATING_OPTIONS = [
  { value: 0, label: 'All Ratings' },
  { value: 4.8, label: '4.8★ & above' },
  { value: 4.5, label: '4.5★ & above' },
  { value: 4.0, label: '4.0★ & above' },
];

/**
 * Shared filter controls used in both Desktop Sidebar and Mobile Bottom Sheet.
 */
export function MarketplaceFilters({
  categories,
  selectedCategory,
  onSelectCategory,
  maxPrice,
  onChangeMaxPrice,
  minRating,
  onChangeMinRating,
  organicOnly,
  onToggleOrganic,
  onReset,
  onCloseMobile,
  isMobile = false,
}) {
  return (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h4 className="font-heading text-sm font-bold text-deep mb-3">
          Category
        </h4>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={[
                  'min-h-[44px] px-4 py-1.5 rounded-full text-xs font-heading font-semibold border transition-colors cursor-pointer',
                  active
                    ? 'bg-deep text-white border-deep'
                    : 'bg-cream-soft text-soil border-soil/15 hover:border-fresh',
                ].join(' ')}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h4 className="font-heading text-sm font-bold text-deep">
            Max Price
          </h4>
          <span className="px-2.5 py-0.5 rounded-full bg-harvest/20 text-soil-dark font-heading text-xs font-bold tabular-nums">
            Up to ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>

        <input
          type="range"
          min={300}
          max={13000}
          step={100}
          value={maxPrice}
          onChange={(e) => onChangeMaxPrice(Number(e.target.value))}
          aria-label="Maximum price filter"
          className="w-full accent-deep cursor-pointer h-2 rounded-lg bg-cream-warm"
        />

        <div className="flex justify-between text-[11px] text-soil/65 mt-1.5 tabular-nums">
          <span>₹300</span>
          <span>₹6,500</span>
          <span>₹13,000</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <h4 className="font-heading text-sm font-bold text-deep mb-2.5">
          Customer Rating
        </h4>
        <div className="space-y-1.5">
          {RATING_OPTIONS.map((opt) => {
            const active = minRating === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeMinRating(opt.value)}
                className={[
                  'w-full min-h-[42px] px-3.5 py-2 rounded-2xl text-sm flex items-center justify-between border transition-colors cursor-pointer',
                  active
                    ? 'bg-fresh/15 border-fresh text-deep font-semibold'
                    : 'bg-cream-soft border-soil/10 text-soil hover:border-fresh/50',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-2">
                  <Star
                    className={[
                      'w-4 h-4',
                      opt.value > 0
                        ? 'fill-harvest text-harvest'
                        : 'text-soil/40',
                    ].join(' ')}
                  />
                  <span>{opt.label}</span>
                </span>
                {active && (
                  <span className="w-2 h-2 rounded-full bg-deep" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Organic Only Toggle */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onToggleOrganic}
          role="switch"
          aria-checked={organicOnly}
          className={[
            'w-full min-h-[48px] px-4 py-2.5 rounded-2xl border flex items-center justify-between transition-colors cursor-pointer',
            organicOnly
              ? 'bg-fresh/15 border-fresh text-deep'
              : 'bg-cream-soft border-soil/15 text-soil',
          ].join(' ')}
        >
          <span className="inline-flex items-center gap-2.5 text-sm font-heading font-semibold">
            <Leaf className="w-4 h-4 text-fresh-dark" />
            <span>Organic / Bio Only</span>
          </span>
          <span
            className={[
              'w-11 h-6 rounded-full p-0.5 transition-colors flex items-center',
              organicOnly ? 'bg-deep justify-end' : 'bg-soil/25 justify-start',
            ].join(' ')}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
          </span>
        </button>
      </div>

      {/* Actions */}
      <div className="pt-2 flex flex-col gap-2.5">
        {isMobile && onCloseMobile && (
          <Button variant="primary" fullWidth onClick={onCloseMobile}>
            Apply Filters
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          onClick={onReset}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );
}

export default MarketplaceFilters;
