export function GameCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-white/5 bg-steam-card">
      <div className="shimmer aspect-[4/3] w-full" />
      <div className="space-y-2 p-3">
        <div className="shimmer h-4 w-3/4 rounded" />
        <div className="shimmer h-3 w-1/2 rounded" />
        <div className="flex gap-1.5">
          <div className="shimmer h-3 w-12 rounded" />
          <div className="shimmer h-3 w-14 rounded" />
        </div>
      </div>
    </div>
  )
}

export function GameCardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <GameCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6">
      <div className="shimmer h-64 w-full rounded-xl" />
      <div className="shimmer h-6 w-2/3 rounded" />
      <div className="shimmer h-4 w-1/2 rounded" />
      <div className="shimmer h-32 w-full rounded-xl" />
    </div>
  )
}
