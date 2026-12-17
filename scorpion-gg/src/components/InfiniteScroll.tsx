import { useEffect, useRef } from 'react'
import { GameCardGridSkeleton } from './Skeletons'

export default function InfiniteScroll({
  hasMore,
  onLoadMore,
  loading,
}: {
  hasMore: boolean
  onLoadMore: () => void
  loading: boolean
}) {
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!hasMore || loading) return
    const el = sentinel.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onLoadMore()
      },
      { rootMargin: '400px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loading, onLoadMore])

  return (
    <div>
      {loading && <GameCardGridSkeleton count={4} />}
      <div ref={sentinel} className="h-1" />
    </div>
  )
}
