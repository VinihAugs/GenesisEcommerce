export function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card rounded-xl border border-border overflow-hidden animate-pulse">
          <div className="aspect-[4/3] bg-muted relative overflow-hidden">
            <div className="absolute inset-0 animate-shimmer" />
          </div>
          <div className="p-4 space-y-2">
            <div className="h-5 w-24 bg-muted rounded" />
            <div className="h-3 w-full bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}
