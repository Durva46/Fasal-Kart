/**
 * Organic pulse skeleton loader matching ProductCard dimensions.
 */
export function ProductSkeleton() {
  return (
    <div className="bg-card rounded-3xl border border-soil/10 shadow-card overflow-hidden animate-pulse flex flex-col justify-between">
      <div>
        <div className="h-44 sm:h-48 bg-cream-warm/80" />
        <div className="p-5 space-y-3">
          <div className="flex justify-between">
            <div className="h-3 w-16 rounded-full bg-cream-warm" />
            <div className="h-4 w-20 rounded-full bg-fresh/15" />
          </div>
          <div className="h-5 w-4/5 rounded-xl bg-cream-warm" />
          <div className="h-4 w-full rounded-xl bg-cream-warm/70" />
          <div className="h-3 w-2/3 rounded-xl bg-cream-warm/60" />
        </div>
      </div>
      <div className="px-5 pb-5 pt-3 border-t border-soil/10 flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-6 w-20 rounded-xl bg-cream-warm" />
          <div className="h-3 w-14 rounded-xl bg-cream-warm/70" />
        </div>
        <div className="h-10 w-28 rounded-2xl bg-deep/15" />
      </div>
    </div>
  );
}

export default ProductSkeleton;
