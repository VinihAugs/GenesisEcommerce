export function ProductsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      className={`grid grid-cols-1 ${count <= 3 ? "md:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"} gap-6`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-card rounded-xl border border-border overflow-hidden animate-pulse">
          <div
            className={`${count <= 3 ? "aspect-[4/3]" : "aspect-square"} bg-muted relative overflow-hidden`}
          >
            <div className="absolute inset-0 animate-shimmer" />
          </div>
          <div className="p-4 space-y-3">
            <div className="h-3 w-16 bg-muted rounded" />
            <div className="h-5 w-3/4 bg-muted rounded" />
            {count <= 3 && <div className="h-4 w-full bg-muted rounded" />}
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
