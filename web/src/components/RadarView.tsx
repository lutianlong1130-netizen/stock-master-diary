import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Compass, Filter, Layers, ShieldAlert, TrendingUp } from 'lucide-react'
import { BriefData } from '../types'
import { AnimatedBarList } from './AnimatedBarList'
import { GlossaryText } from './GlossaryText'
import { InteractiveRRG } from './InteractiveRRG'

interface RadarViewProps {
  brief: BriefData
  allBriefsAsc: BriefData[]
}

export const RadarView: React.FC<RadarViewProps> = ({ brief, allBriefsAsc }) => {
  const [onlyMovers, setOnlyMovers] = useState(false)
  const [leaderFilter, setLeaderFilter] = useState<'all' | 'bull' | 'warn'>('all')

  const displayedStocks = useMemo(() => {
    if (!onlyMovers) return brief.chart2_stocks
    return brief.chart2_stocks.filter((s) => Math.abs(s.pct || 0) >= 2.0)
  }, [brief.chart2_stocks, onlyMovers])

  const filteredLeaders = useMemo(() => {
    return brief.stage_leaders.filter((l) => {
      if (leaderFilter === 'all') return true
      if (leaderFilter === 'warn') return l.status_cls === 'pill-red' || l.cls === 'neg'
      return l.status_cls !== 'pill-red' && l.cls !== 'neg'
    })
  }, [brief.stage_leaders, leaderFilter])

  return (
    <div className="space-y-6 pb-8">
      {/* Interactive Multi-Day RRG Rotation */}
      <InteractiveRRG
        allBriefsAsc={allBriefsAsc}
        currentBriefDate={brief.meta.local_date}
      />

      {/* Sector Rotation & Core/Stage Mover Stocks */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4" style={{ color: 'var(--gold)' }} />
              <h3 className="text-sm sm:text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                标普 500 板块轮动强弱
              </h3>
            </div>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {brief.meta.us_date}
            </span>
          </div>
          <AnimatedBarList items={brief.chart2_sectors} highlightAbs={2.0} />
        </div>

        <div className="editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--gold)' }} />
              <h3 className="text-sm sm:text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                核心自选股 & 阶段异动龙头
              </h3>
            </div>
            <button
              onClick={() => setOnlyMovers((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer"
              style={{
                background: onlyMovers ? 'var(--gold)' : 'var(--bg-subtle)',
                color: onlyMovers ? '#FFFFFF' : 'var(--ink-muted)',
              }}
            >
              <Filter className="w-3 h-3" />
              {onlyMovers ? '仅看 ±2% 异动' : '筛选 ±2% 异动'}
            </button>
          </div>
          <AnimatedBarList items={displayedStocks} highlightAbs={2.0} />
        </div>
      </section>

      {/* Key Tracks Panoramic Cards */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Layers className="w-4 h-4" style={{ color: 'var(--gold)' }} />
          <h3 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
            核心赛道全景速览
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {brief.key_tracks.map((track, idx) => (
            <motion.div
              key={track.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="editorial-card rounded-2xl p-4"
            >
              <div className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--gold)' }}>
                {track.name}
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed m-0">
                <GlossaryText text={track.summary} />
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stage Leaders Watchlist */}
      <section className="editorial-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span
              className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
            >
              Stage Leaders Watchlist
            </span>
            <h3 className="text-base sm:text-lg font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
              阶段强势股追踪池（动态延续 & 证伪红线）
            </h3>
          </div>

          <div
            className="inline-flex rounded-xl p-1 text-xs"
            style={{ background: 'var(--bg-subtle)' }}
          >
            {(
              [
                ['all', '全部追踪'],
                ['bull', '强势领涨'],
                ['warn', '分歧/预警'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setLeaderFilter(k)}
                className="rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer"
                style={{
                  background: leaderFilter === k ? 'var(--bg-elevated)' : 'transparent',
                  color: leaderFilter === k ? 'var(--ink-navy)' : 'var(--ink-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredLeaders.map((item, idx) => {
            const isNeg = item.status_cls === 'pill-red' || item.cls === 'neg'
            const pillBg =
              item.status_cls === 'pill-green'
                ? 'var(--bull-soft)'
                : item.status_cls === 'pill-blue'
                  ? 'var(--info-soft)'
                  : 'var(--bear-soft)'
            const pillFg =
              item.status_cls === 'pill-green'
                ? 'var(--bull)'
                : item.status_cls === 'pill-blue'
                  ? 'var(--info)'
                  : 'var(--bear)'

            return (
              <motion.div
                key={item.ticker}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="rounded-2xl p-4 space-y-3"
                style={{
                  background: 'var(--bg-subtle)',
                  border: `1px solid ${isNeg ? 'rgba(244,63,94,0.28)' : 'var(--surface-border)'}`,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-sm sm:text-base font-bold" style={{ color: 'var(--ink-navy)' }}>
                        {item.ticker}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                        style={{ background: pillBg, color: pillFg }}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {item.theme} · 入池 {item.entry_date}
                    </div>
                  </div>
                  <div className="text-right font-mono-num">
                    <div className="text-sm font-bold" style={{ color: 'var(--ink-navy)' }}>
                      {item.price}
                    </div>
                    <div
                      className="text-xs font-bold"
                      style={{ color: isNeg ? 'var(--bear)' : 'var(--bull)' }}
                    >
                      {item.change}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs leading-relaxed">
                  <div className="rounded-xl p-2.5" style={{ background: 'var(--bull-soft)' }}>
                    <span className="font-bold mr-1" style={{ color: 'var(--bull)' }}>
                      ▲ 多头催化：
                    </span>
                    <GlossaryText text={item.bull_trigger} />
                  </div>
                  <div className="rounded-xl p-2.5" style={{ background: 'var(--bear-soft)' }}>
                    <span className="inline-flex items-center gap-1 font-bold mr-1" style={{ color: 'var(--bear)' }}>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      证伪红线：
                    </span>
                    <GlossaryText text={item.invalidation} />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
