import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  ChevronDown,
  Compass,
  Flame,
  Printer,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { BriefData } from '../types'
import { AnimatedNumber } from './AnimatedNumber'
import { GlossaryText } from './GlossaryText'

interface BriefViewProps {
  brief: BriefData
}

export const BriefView: React.FC<BriefViewProps> = ({ brief }) => {
  const [readingMode, setReadingMode] = useState<'full' | 'fast'>('full')
  const [expandedEvents, setExpandedEvents] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
  })
  const [eventLens, setEventLens] = useState<'both' | 'bull' | 'bear'>('both')

  const maxEqPct = Math.max(
    1.5,
    ...brief.chart1_equities.map((e) => Math.abs(e.pct || 0))
  )

  const toggleEvent = (idx: number) => {
    setExpandedEvents((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Masthead Editorial Hero */}
      <motion.section
        key={brief.meta.local_date}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38 }}
        className="relative overflow-hidden rounded-3xl p-5 sm:p-7 text-white shadow-xl"
        style={{ background: 'var(--hero-bg)' }}
      >
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full blur-3xl opacity-30"
          style={{ background: '#E0B45A' }}
        />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-widest uppercase text-[#E6CFA0] mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num">
                SYDNEY {brief.meta.local_date} · US SESSION {brief.meta.us_date}
              </span>
              {brief.open_forecast && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E0B45A]/20 border border-[#E0B45A]/45 px-2 py-0.5 text-[10px] font-bold tracking-normal text-[#F6DFA8]">
                  含今夜开盘推演
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 no-print">
              <div className="inline-flex rounded-full bg-white/10 p-0.5 backdrop-blur-sm">
                <button
                  onClick={() => setReadingMode('fast')}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                    readingMode === 'fast' ? 'bg-[#E0B45A] text-[#0F243E]' : 'text-white/80'
                  }`}
                >
                  3分钟速读
                </button>
                <button
                  onClick={() => setReadingMode('full')}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                    readingMode === 'full' ? 'bg-[#E0B45A] text-[#0F243E]' : 'text-white/80'
                  }`}
                >
                  买方精读
                </button>
              </div>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] text-white/90 transition cursor-pointer"
                title="导出或打印当期早报 PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">导出 PDF</span>
              </button>
            </div>
          </div>

          <h1 className="font-serif-editorial text-xl sm:text-3xl font-bold leading-snug tracking-tight m-0 text-white">
            {brief.meta.headline}
          </h1>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white/8 border border-white/12 px-4 py-3 backdrop-blur-md">
            <div className="text-xs sm:text-sm">
              <span className="text-[#E6CFA0] font-semibold mr-1.5">周期定位</span>
              <span className="text-white/95 font-medium">{brief.meta.regime_label}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 rounded-full bg-[#E0B45A]/20 border border-[#E0B45A]/40 px-3 py-1 text-xs font-semibold text-[#F6DFA8]">
              <Activity className="w-3.5 h-3.5" />
              {brief.meta.risk_appetite}
            </span>
          </div>

          <p className="mt-3 text-xs text-slate-300/90 leading-relaxed m-0">
            <GlossaryText text={brief.regime_short} />
          </p>
        </div>
      </motion.section>

      {/* Section 01: Executive CIO Verdict */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="font-serif-editorial text-sm font-bold px-2 py-0.5 rounded-md bg-[#0F243E] text-white">
              01
            </span>
            <h2 className="text-base sm:text-lg font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
              巨鳄核心研判（30 秒读懂今日定价）
            </h2>
          </div>
          <span className="hidden sm:inline text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--gold)' }}>
            Executive CIO Verdict
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {brief.executive_verdict.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
              className="editorial-card rounded-2xl p-4 flex gap-3.5"
            >
              <div
                className="font-serif-editorial text-2xl font-bold leading-none shrink-0 pt-0.5"
                style={{ color: 'var(--gold)' }}
              >
                0{idx + 1}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold m-0 mb-1.5" style={{ color: 'var(--ink-navy)' }}>
                  <GlossaryText text={item.title} />
                </h3>
                <p className="text-xs sm:text-[13px] leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
                  <GlossaryText text={item.body} />
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pre-Market News & US Open Forecast (when available) */}
      {brief.open_forecast && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4"
          style={{ borderColor: 'var(--gold-border)' }}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="font-serif-editorial text-xs font-bold px-2 py-0.5 rounded-md shrink-0"
                style={{ background: 'var(--gold)', color: '#0F243E' }}
              >
                OPEN
              </span>
              <h2 className="text-base sm:text-lg font-bold m-0 leading-snug" style={{ color: 'var(--ink-navy)' }}>
                今夜美股开盘走势推演（盘前新闻 × 期指 × 三剧本）
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  background:
                    brief.open_forecast.bias_tone === 'bull'
                      ? 'var(--bull-soft)'
                      : brief.open_forecast.bias_tone === 'bear'
                        ? 'var(--bear-soft)'
                        : 'var(--gold-soft)',
                  color:
                    brief.open_forecast.bias_tone === 'bull'
                      ? 'var(--bull)'
                      : brief.open_forecast.bias_tone === 'bear'
                        ? 'var(--bear)'
                        : 'var(--gold)',
                }}
              >
                <Compass className="w-3.5 h-3.5" />
                {brief.open_forecast.headline_bias}
              </span>
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
              >
                置信度：{brief.open_forecast.confidence}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            <span>{brief.open_forecast.session_label}</span>
          </div>

          {/* Forecast Executive Summary */}
          <div
            className="rounded-xl p-3.5 text-xs sm:text-[13px] leading-relaxed"
            style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}
          >
            <GlossaryText text={brief.open_forecast.summary} />
          </div>

          {/* Futures & Pre-Market Snapshot */}
          {brief.open_forecast.futures_snapshot.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {brief.open_forecast.futures_snapshot.map((f) => {
                const color =
                  f.cls === 'pos'
                    ? 'var(--bull)'
                    : f.cls === 'neg'
                      ? 'var(--bear)'
                      : 'var(--warn)'
                return (
                  <div
                    key={f.name}
                    className="rounded-xl p-3 min-w-0"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)' }}
                  >
                    <div className="text-[11px] font-medium truncate" style={{ color: 'var(--ink-muted)' }}>
                      {f.name}
                    </div>
                    <div className="font-mono-num text-sm sm:text-base font-bold mt-0.5 truncate" style={{ color: 'var(--ink-navy)' }}>
                      {f.value}
                    </div>
                    <div className="font-mono-num text-[11px] font-semibold mt-0.5 truncate" style={{ color }}>
                      {f.change}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Pre-Market Breaking News Drivers */}
          {brief.open_forecast.news_drivers.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--ink-navy)' }}>
                <Zap className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                <span>盘前最新新闻催化与开盘定价权重</span>
              </div>
              <div className="space-y-2">
                {brief.open_forecast.news_drivers.map((drv) => {
                  const isBull = drv.impact === 'bull'
                  const isBear = drv.impact === 'bear'
                  return (
                    <div
                      key={drv.title}
                      className="rounded-xl p-3 flex flex-col sm:flex-row sm:items-start gap-2"
                      style={{ background: 'var(--bg-subtle)' }}
                    >
                      <span
                        className="shrink-0 self-start rounded-md px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          background: isBull ? 'var(--bull-soft)' : isBear ? 'var(--bear-soft)' : 'var(--info-soft)',
                          color: isBull ? 'var(--bull)' : isBear ? 'var(--bear)' : 'var(--info)',
                        }}
                      >
                        {isBull ? '▲ 利多' : isBear ? '▼ 利空' : '● 中性/分化'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold mb-0.5" style={{ color: 'var(--ink-navy)' }}>
                          <GlossaryText text={drv.title} />
                        </div>
                        <p className="text-[11.5px] leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
                          <GlossaryText text={drv.detail} />
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* 3 Opening Scenarios */}
          {brief.open_forecast.scenarios.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {brief.open_forecast.scenarios.map((sc) => {
                const accent =
                  sc.tone === 'bull'
                    ? 'var(--bull)'
                    : sc.tone === 'bear'
                      ? 'var(--bear)'
                      : 'var(--gold)'
                const bg =
                  sc.tone === 'bull'
                    ? 'var(--bull-soft)'
                    : sc.tone === 'bear'
                      ? 'var(--bear-soft)'
                      : 'var(--bg-subtle)'
                return (
                  <div
                    key={sc.label}
                    className="rounded-xl p-3.5 space-y-2"
                    style={{ background: bg, border: '1px solid var(--surface-border)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold" style={{ color: accent }}>
                        {sc.label}
                      </span>
                      <span
                        className="font-mono-num rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{ background: 'var(--bg-elevated)', color: accent }}
                      >
                        {sc.probability}
                      </span>
                    </div>
                    <p className="text-[11.5px] leading-relaxed m-0" style={{ color: 'var(--ink)' }}>
                      <GlossaryText text={sc.path} />
                    </p>
                    <div className="pt-1.5 border-t text-[11px]" style={{ borderColor: 'var(--surface-border)', color: 'var(--ink-muted)' }}>
                      <strong style={{ color: 'var(--ink-navy)' }}>观察/证伪位：</strong>
                      <GlossaryText text={sc.watch_trigger} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Pre-Market Watchlist */}
          {brief.open_forecast.open_watchlist.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--ink-navy)' }}>
                <Target className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                <span>今夜开盘重点观察标的与关键点位</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {brief.open_forecast.open_watchlist.map((w) => {
                  const isBull = w.bias === 'bull'
                  const isBear = w.bias === 'bear'
                  return (
                    <div
                      key={w.ticker}
                      className="rounded-xl p-3 flex flex-col gap-1"
                      style={{ background: 'var(--bg-subtle)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-xs font-bold" style={{ color: 'var(--ink-navy)' }}>
                          {w.ticker}
                        </span>
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                          style={{
                            background: isBull ? 'var(--bull-soft)' : isBear ? 'var(--bear-soft)' : 'var(--gold-soft)',
                            color: isBull ? 'var(--bull)' : isBear ? 'var(--bear)' : 'var(--gold)',
                          }}
                        >
                          {isBull ? '偏强观察' : isBear ? '承压观察' : '多空分歧'}
                        </span>
                      </div>
                      <div className="text-[11.5px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                        <GlossaryText text={w.catalyst} />
                      </div>
                      <div className="font-mono-num text-[11px] font-semibold" style={{ color: 'var(--ink)' }}>
                        关键位：{w.key_level}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Risk / Whipsaw Note */}
          {brief.open_forecast.risk_note && (
            <div
              className="rounded-xl p-3 text-[11.5px] flex items-start gap-2"
              style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--warn)' }} />
              <div>
                <strong style={{ color: 'var(--ink-navy)' }}>开盘防脉冲风控提示：</strong>
                <GlossaryText text={brief.open_forecast.risk_note} />
              </div>
            </div>
          )}
        </motion.section>
      )}

      {/* Cross-Asset Dashboard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Equity Indices & ETFs */}
        <div className="lg:col-span-6 editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--gold)' }} />
              <h3 className="text-sm sm:text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                核心股指与 ETF 收盘仪表
              </h3>
            </div>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {brief.us_trading_day_label}
            </span>
          </div>

          <div className="space-y-2.5">
            {brief.chart1_equities.map((eq, idx) => {
              const isPos = eq.pct >= 0
              const wPct = Math.max(4, (Math.abs(eq.pct) / maxEqPct) * 100)
              return (
                <div
                  key={eq.name}
                  className="rounded-xl px-3 py-2"
                  style={{ background: 'var(--bg-subtle)' }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs sm:text-[13px] font-bold" style={{ color: 'var(--ink)' }}>
                      {eq.name}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <AnimatedNumber
                        value={eq.value}
                        className="font-mono-num text-xs"
                      />
                      <span
                        className="font-mono-num text-xs font-bold inline-flex items-center"
                        style={{ color: isPos ? 'var(--bull)' : 'var(--bear)' }}
                      >
                        {isPos ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                        {eq.pct_label}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden bg-slate-400/15">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${wPct}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 20, delay: idx * 0.04 }}
                      className="h-full rounded-full"
                      style={{ background: isPos ? 'var(--bull)' : 'var(--bear)' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Cross-Asset Macro Anchors */}
        <div className="lg:col-span-6 editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4" style={{ color: 'var(--gold)' }} />
              <h3 className="text-sm sm:text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                跨资产定价锚（债 · 汇 · 波动率 · 商品）
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {brief.chart1_macros.map((m, idx) => {
              const isAlert = m.tone === 'warn' || m.tone === 'down'
              const badgeColor =
                m.tone === 'up'
                  ? 'var(--bull)'
                  : m.tone === 'down'
                    ? 'var(--bear)'
                    : m.tone === 'warn'
                      ? 'var(--warn)'
                      : 'var(--info)'
              const badgeBg =
                m.tone === 'up'
                  ? 'var(--bull-soft)'
                  : m.tone === 'down'
                    ? 'var(--bear-soft)'
                    : m.tone === 'warn'
                      ? 'var(--warn-soft)'
                      : 'var(--info-soft)'

              return (
                <motion.div
                  key={m.name}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`rounded-xl p-3 relative overflow-hidden ${
                    idx === 4 ? 'sm:col-span-2' : ''
                  }`}
                  style={{
                    background: 'var(--bg-subtle)',
                    borderLeft: `3.5px solid ${badgeColor}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                      <GlossaryText text={m.name} />
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold font-mono-num"
                      style={{ background: badgeBg, color: badgeColor }}
                    >
                      {isAlert && (
                        <span className="relative flex h-1.5 w-1.5">
                          <span
                            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                            style={{ background: badgeColor }}
                          />
                          <span
                            className="relative inline-flex rounded-full h-1.5 w-1.5"
                            style={{ background: badgeColor }}
                          />
                        </span>
                      )}
                      {m.change}
                    </span>
                  </div>
                  <div className="mt-1 font-mono-num text-lg sm:text-xl font-bold" style={{ color: 'var(--ink-navy)' }}>
                    <AnimatedNumber value={m.value} />
                  </div>
                  <div className="mt-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    <GlossaryText text={m.note} />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 02: Major Events Long/Short Playbook */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="font-serif-editorial text-sm font-bold px-2 py-0.5 rounded-md bg-[#0F243E] text-white">
              02
            </span>
            <h2 className="text-base sm:text-lg font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
              当期核心热点与巨鳄多空深度博弈
            </h2>
          </div>

          <div
            className="inline-flex rounded-xl p-1 text-xs no-print"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)' }}
          >
            {(
              [
                ['both', '双边全景'],
                ['bull', '仅看多头'],
                ['bear', '仅看空头红线'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setEventLens(k)}
                className="rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer"
                style={{
                  background: eventLens === k ? 'var(--bg-elevated)' : 'transparent',
                  color:
                    eventLens === k
                      ? k === 'bull'
                        ? 'var(--bull)'
                        : k === 'bear'
                          ? 'var(--bear)'
                          : 'var(--ink-navy)'
                      : 'var(--ink-muted)',
                  boxShadow: eventLens === k ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {brief.major_events.map((ev, idx) => {
            const isOpen = readingMode === 'full' ? (expandedEvents[idx] ?? true) : Boolean(expandedEvents[idx])
            return (
              <motion.article
                key={ev.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="editorial-card rounded-2xl overflow-hidden"
              >
                <div
                  onClick={() => toggleEvent(idx)}
                  className="p-4 sm:p-5 cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="rounded-md px-2 py-0.5 text-[11px] font-bold"
                        style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                      >
                        热点 0{idx + 1} · {ev.category}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold leading-snug m-0" style={{ color: 'var(--ink-navy)' }}>
                      <GlossaryText text={ev.title} />
                    </h3>
                  </div>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    className="rounded-full p-1.5 shrink-0 mt-1"
                    style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 pb-5 space-y-3.5 border-t pt-3.5" style={{ borderColor: 'var(--surface-border)' }}>
                        <p className="text-xs sm:text-[13.5px] leading-relaxed m-0">
                          <strong style={{ color: 'var(--ink-navy)' }}>事件与预期差：</strong>
                          <GlossaryText text={`${ev.fact} ${ev.pricing}`} />
                        </p>

                        <div
                          className={`grid gap-3 ${
                            eventLens === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                          }`}
                        >
                          {eventLens !== 'bear' && (
                            <div
                              className="rounded-xl p-3.5"
                              style={{
                                background: 'var(--bull-soft)',
                                borderLeft: '3.5px solid var(--bull)',
                              }}
                            >
                              <div className="flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: 'var(--bull)' }}>
                                <ArrowUpRight className="w-4 h-4" />
                                多头逻辑（Bull Case）
                              </div>
                              <p className="text-xs sm:text-[13px] leading-relaxed m-0">
                                <GlossaryText text={ev.bull_case} />
                              </p>
                            </div>
                          )}

                          {eventLens !== 'bull' && (
                            <div
                              className="rounded-xl p-3.5"
                              style={{
                                background: 'var(--bear-soft)',
                                borderLeft: '3.5px solid var(--bear)',
                              }}
                            >
                              <div className="flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: 'var(--bear)' }}>
                                <ShieldAlert className="w-4 h-4" />
                                空头逻辑与证伪红线（Bear & Invalidation）
                              </div>
                              <p className="text-xs sm:text-[13px] leading-relaxed m-0">
                                <GlossaryText text={ev.bear_case} />
                              </p>
                            </div>
                          )}
                        </div>

                        <div
                          className="rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] flex items-start gap-2"
                          style={{ background: 'var(--bg-subtle)', color: 'var(--ink)' }}
                        >
                          <Scale className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
                          <div>
                            <strong style={{ color: 'var(--ink-navy)' }}>机构多空工具映射：</strong>
                            <GlossaryText text={ev.instruments} />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            )
          })}
        </div>
      </section>

      {/* Wall Street Bull vs Bear + Catalyst Radar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 editorial-card rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <span className="font-serif-editorial text-sm font-bold px-2 py-0.5 rounded-md bg-[#0F243E] text-white">
              05
            </span>
            <h2 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
              华尔街顶级机构多空分歧
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl p-3.5" style={{ background: 'var(--bull-soft)' }}>
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--bull)' }}>
                ▲ 多头阵营核心逻辑
              </div>
              <ul className="space-y-2 m-0 pl-4 text-xs leading-relaxed">
                {brief.wall_street.bulls.map((b) => (
                  <li key={b.house}>
                    <strong>{b.house}</strong>：<GlossaryText text={b.view} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl p-3.5" style={{ background: 'var(--bear-soft)' }}>
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--bear)' }}>
                ▼ 谨慎 / 空头阵营警示
              </div>
              <ul className="space-y-2 m-0 pl-4 text-xs leading-relaxed">
                {brief.wall_street.bears.map((b) => (
                  <li key={b.house}>
                    <strong>{b.house}</strong>：<GlossaryText text={b.view} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="rounded-xl p-3.5 text-xs sm:text-[13px] leading-relaxed"
            style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}
          >
            <span className="inline-flex items-center gap-1 font-bold mr-1" style={{ color: 'var(--gold)' }}>
              <Sparkles className="w-3.5 h-3.5" />
              巨鳄综合研判：
            </span>
            <GlossaryText text={brief.wall_street.synthesis} />
          </div>
        </div>

        {/* Upcoming Catalyst Radar */}
        <div className="lg:col-span-5 editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3.5">
            <span className="font-serif-editorial text-sm font-bold px-2 py-0.5 rounded-md bg-[#0F243E] text-white">
              06
            </span>
            <h2 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
              下一阶段关键催化雷达
            </h2>
          </div>

          <div className="relative pl-4 space-y-3 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[var(--gold-border)]">
            {brief.catalysts.map((c, idx) => (
              <div
                key={c.event}
                className="relative rounded-xl p-3"
                style={{ background: 'var(--bg-subtle)' }}
              >
                <span
                  className="absolute -left-[15px] top-4 h-2.5 w-2.5 rounded-full border-2"
                  style={{
                    background: idx === 0 ? 'var(--gold)' : 'var(--bg-elevated)',
                    borderColor: 'var(--gold)',
                  }}
                />
                <div className="flex items-center gap-1.5 text-[11px] font-bold font-mono-num mb-1" style={{ color: 'var(--gold)' }}>
                  <CalendarClock className="w-3.5 h-3.5" />
                  {c.when}
                </div>
                <div className="text-xs font-bold mb-1" style={{ color: 'var(--ink-navy)' }}>
                  <GlossaryText text={c.event} />
                </div>
                <p className="text-[11.5px] leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
                  <GlossaryText text={c.impact} />
                </p>
              </div>
            ))}
          </div>

          {readingMode === 'full' && (
            <div className="mt-3 flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--warn)' }} />
              <span>客观买方投研分析 · 缺失项标明“暂缺” · 非具体买卖指令</span>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
