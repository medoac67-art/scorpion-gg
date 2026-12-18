import { useEffect, useState } from 'react'
import { MessageSquare, Star, ThumbsUp, LoaderCircle } from 'lucide-react'
import { fetchGameReviews, type GameReview } from '../lib/catalogApi'

function stripTags(html?: string): string {
  if (!html) return ''
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

export default function GameReviews({ appid }: { appid: number }) {
  const [reviews, setReviews] = useState<GameReview[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [sortBy, setSortBy] = useState<'newest' | 'score' | 'upvotes'>('newest')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setFailed(false)
    fetchGameReviews(appid, sortBy, 20, 0)
      .then((res) => {
        if (cancelled) return
        setReviews(res.reviews)
        setTotalCount(res.totalCount)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [appid, sortBy])

  return (
    <section className="rounded-xl border border-white/[0.08] bg-[#18181b] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#f0f1f7]">
          <MessageSquare className="h-4 w-4 text-[#8e919b]" />
          Reviews
          {totalCount > 0 && (
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] font-medium text-[#d0d1d7]">
              {totalCount.toLocaleString()}
            </span>
          )}
        </h2>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'score' | 'upvotes')}
          className="rounded-lg border border-white/10 bg-[#0d0d0d] px-2.5 py-1 text-xs text-[#d0d1d7] outline-none focus:border-white/30"
        >
          <option value="newest">Newest</option>
          <option value="upvotes">Most Helpful</option>
          <option value="score">Highest Rated</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#8e919b]">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Loading reviews…
        </div>
      ) : failed ? (
        <p className="py-6 text-center text-xs text-[#8e919b]">
          Reviews are unavailable right now.
        </p>
      ) : reviews.length === 0 ? (
        <p className="py-6 text-center text-xs text-[#8e919b]">
          No reviews yet for this title.
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => {
            const author = r.user?.displayName || r.user?.username || 'Player'
            const text = stripTags(r.reviewHtml)
            const dateStr = r.createdAt
              ? new Date(r.createdAt).toLocaleDateString()
              : ''
            return (
              <article
                key={r.id}
                className="rounded-lg border border-white/[0.06] bg-[#121212] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {r.user?.profileImageUrl ? (
                      <img
                        src={r.user.profileImageUrl}
                        alt=""
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white/70">
                        {author.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-[#f0f1f7]">{author}</p>
                      {dateStr && <p className="text-[10px] text-[#8e919b]">{dateStr}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-[11px] text-[#8e919b]">
                    {typeof r.score === 'number' && (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-[#f0f1f7]">
                        <Star className="h-3 w-3 fill-current text-[#ffc107]" />
                        {r.score}/5
                      </span>
                    )}
                    {typeof r.upvotes === 'number' && (
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" />
                        {r.upvotes}
                      </span>
                    )}
                  </div>
                </div>

                {text && (
                  <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-[#d0d1d7]">
                    {text}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
