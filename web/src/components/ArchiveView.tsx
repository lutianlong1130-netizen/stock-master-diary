import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Calendar, History, Search, Tag } from 'lucide-react'
import { BriefData, TrackerData } from '../types'

interface ArchiveViewProps {
  briefs: BriefData[]
  tracker: TrackerData
  onSelectDateAndGoBrief: (date: string) => void
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  briefs,
  tracker,
  onSelectDateAndGoBrief,
}) => {
  const [query, setQuery] = useState('')

  const hotTags = ['NVDA', 'AVGO', 'MU', 'VIX', '美债', 'DXY', 'MSTR', '黄金', '关税', '非农']

  const matchedBriefs = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return briefs
    return briefs.filter((b) => JSON.stringify(b).toLowerCase().includes(q))
  }, [briefs, query])

  const history = tracker.history ?? []

  // Simple responsive SVG trend chart for SPX & VIX across history
  const chartW = 560
  const chartH = 155
  const padX = 44
  const spxVals = history.map((h) => h.spx)
  const spxMin = Math.min(...(spxVals.length ? spxVals : [7200])) - 30
  const spxMax = Math.max(...(spxVals.length ? spxVals : [7400])) + 30

  const points = history.map((h, i) => {
    const x =
      history.length === 1
        ? chartW / 2
        : padX + (i / (history.length - 1)) * (chartW - padX * 2)
    const y =
      120 - ((h.spx - spxMin) / Math.max(1, spxMax - spxMin)) * 84
    return { ...h, x, y }
  })

  return (
    <div className="space-y-6 pb-8">
      {/* Multi-Day Macro Trend Card */}
      <section className="editorial-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" style={{ color: 'var(--gold)' }} />
            <h3 className="text-sm sm:text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
              跨日宏观周期轨迹（标普 500 × 10Y 美债 × VIX）
            </h3>
          </div>
          <span className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            共追踪 {history.length} 个交易节点
          </span>
        </div>

        <div className="rounded-2xl p-3" style={{ background: 'var(--bg-subtle)' }}>
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
            <defs>
              <linearGradient id="spxFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {points.length > 1 && (
              <>
                <path
                  d={`M ${points[0].x} 130 ${points.map((p) => `L ${p.x} ${p.y}`).join(' ')} L ${points[points.length - 1].x} 130 Z`}
                  fill="url(#spxFill)"
                />
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7 }}
                  d={`M ${points.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="var(--gold)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </>
            )}

            {points.map((p) => (
              <g key={p.date} style={{ cursor: 'pointer' }} onClick={() => onSelectDateAndGoBrief(p.date)}>
                <circle cx={p.x} cy={p.y} r="6" fill="var(--ink-navy)" stroke="var(--gold)" strokeWidth="2.5" />
                <text x={p.x} y={p.y - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-navy)" fontFamily="monospace">
                  {p.spx.toFixed(0)}
                </text>
                <text x={p.x} y={145} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)" fontFamily="monospace">
                  {p.date.slice(5)} · VIX {p.vix}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* Instant Full-Text Search across All Historical Briefs */}
      <section className="space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="全文秒搜历史早报：输入标的、事件、标签（如 NVDA、MSCI、非农、DXY）..."
            className="w-full rounded-2xl pl-10 pr-4 py-3 text-sm outline-none editorial-card"
            style={{ color: 'var(--ink)' }}
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <Tag className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--gold)' }} />
          {hotTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setQuery(query === tag ? '' : tag)}
              className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer"
              style={{
                background: query === tag ? 'var(--gold)' : 'var(--bg-subtle)',
                color: query === tag ? '#FFFFFF' : 'var(--ink-muted)',
              }}
            >
              #{tag}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {matchedBriefs.map((b, idx) => (
            <motion.button
              key={b.meta.local_date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => onSelectDateAndGoBrief(b.meta.local_date)}
              className="w-full text-left editorial-card rounded-2xl p-4 sm:p-5 transition hover:translate-y-[-2px] cursor-pointer group"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 font-mono-num text-xs font-bold" style={{ color: 'var(--gold)' }}>
                  <Calendar className="w-3.5 h-3.5" />
                  {b.meta.local_date}
                  <span className="font-normal" style={{ color: 'var(--ink-muted)' }}>
                    (美东 {b.meta.us_date})
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold group-hover:translate-x-0.5 transition" style={{ color: 'var(--info)' }}>
                  打开该期早报 <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-bold m-0 mb-1.5" style={{ color: 'var(--ink-navy)' }}>
                {b.meta.headline}
              </h4>
              <p className="text-xs m-0 mb-2" style={{ color: 'var(--ink-muted)' }}>
                {b.regime_short}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
                  {b.daily_lesson.lesson_id} · {b.daily_lesson.title.slice(0, 18)}…
                </span>
                <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}>
                  {b.meta.regime_label}
                </span>
              </div>
            </motion.button>
          ))}
          {matchedBriefs.length === 0 && (
            <div className="editorial-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
              未检索到包含「{query}」的历史早报记录
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
