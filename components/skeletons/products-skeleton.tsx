export function ProductsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className={count <= 3 ? "product-grid featured" : "product-grid"}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-card rounded-xl border border-border overflow-hidden animate-pulse">
          <div className="photo bg-muted">
            <div className="absolute inset-0 animate-shimmer" />
          </div>
          <div className="p-4 space-y-3">
            <div className="h-3 w-16 bg-muted rounded" />
            <div className="h-5 w-3/4 bg-muted rounded" />

            <div className="flex items-center gap-2">
              <div className="h-4 w-12 bg-muted rounded" />
              <div className="h-3 w-20 bg-muted rounded" />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="h-8 w-20 bg-muted rounded" />
              <div className="h-9 w-24 bg-muted rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
