import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Download,
  Flame,
  GraduationCap,
  Layers,
  Microscope,
  NotebookPen,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  BriefData,
  QuantMetrics,
  QuantPricesData,
  QuantSnapshotData,
  TrackerData,
} from '../types'
import {
  buildCommitteePrompt,
  DEFAULT_QUANT_CONFIG,
  inspectTradingDay,
  QuantBacktestConfig,
  runQuantBacktest,
} from '../quant/backtestEngine'
import { GlossaryText } from './GlossaryText'

type QuantSubTab = 'signal' | 'backtest' | 'robustness' | 'anatomy' | 'learn'

interface JournalEntry {
  id: string
  date: string
  safetyMode: boolean
  weightsSummary: string
  macroRegime: string
  note: string
  createdAt: string
}

const ASSET_COLORS: Record<string, string> = {
  QQQ: '#1A73E8',
  SPY: '#0EA5E9',
  GLD: '#E0B45A',
  TLT: '#10B981',
  XLE: '#F97316',
  IWM: '#8B5CF6',
  SHY: '#94A3B8',
}

const JOURNAL_STORAGE_KEY = 'apex-quant-paper-journal-v1'

const fmtPct = (v: number, signed = false) => {
  const s = (v * 100).toFixed(2)
  return signed && v > 0 ? `+${s}%` : `${s}%`
}

const fmtNum = (v: number) => v.toFixed(2)

function buildSvgPolyline(
  values: number[],
  width: number,
  height: number,
  padX: number,
  padY: number,
  minVal: number,
  maxVal: number,
  useLog = false
): string {
  const n = values.length
  if (n < 2) return ''
  const step = Math.max(1, Math.floor(n / 360))
  const lo = useLog ? Math.log(Math.max(minVal, 1e-4)) : minVal
  const hi = useLog ? Math.log(Math.max(maxVal, 1e-4)) : maxVal
  const span = Math.max(hi - lo, 1e-6)
  const plotW = width - padX * 2
  const plotH = height - padY * 2

  const pts: string[] = []
  for (let i = 0; i < n; i += step) {
    const x = padX + (i / (n - 1)) * plotW
    const v = useLog ? Math.log(Math.max(values[i], 1e-4)) : values[i]
    const y = padY + (1 - (v - lo) / span) * plotH
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  if ((n - 1) % step !== 0) {
    const i = n - 1
    const x = padX + plotW
    const v = useLog ? Math.log(Math.max(values[i], 1e-4)) : values[i]
    const y = padY + (1 - (v - lo) / span) * plotH
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

export const QuantView: React.FC<{
  quant?: QuantSnapshotData | null
  prices?: QuantPricesData | null
  latestBrief?: BriefData
  tracker?: TrackerData
  onJumpToLesson: (lessonId: string) => void
}> = ({ quant, prices, latestBrief, tracker, onJumpToLesson }) => {
  const [subTab, setSubTab] = useState<QuantSubTab>('signal')
  const [config, setConfig] = useState<QuantBacktestConfig>(DEFAULT_QUANT_CONFIG)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [selectedHeatmapKey, setSelectedHeatmapKey] = useState<string>('126-0.1')

  // Day Anatomy state
  const [anatomyDate, setAnatomyDate] = useState<string>(
    quant?.latest_signal.date ?? prices?.dates[prices.dates.length - 1] ?? ''
  )

  // Paper Trading Journal state
  const [journalNote, setJournalNote] = useState('')
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    try {
      const raw = localStorage.getItem(JOURNAL_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as JournalEntry[]) : []
    } catch {
      return []
    }
  })

  // Live browser backtest on current config
  const liveResult = useMemo(() => {
    if (!prices || !prices.dates?.length) return null
    return runQuantBacktest(prices, config)
  }, [prices, config])

  // Control comparison without Kill Switch (using same config except useKillSwitch=false)
  const noKsResult = useMemo(() => {
    if (!prices || !prices.dates?.length) return null
    return runQuantBacktest(prices, { ...config, useKillSwitch: false, cheatLookahead: false })
  }, [prices, config])

  // Day Anatomy detail
  const anatomyDetail = useMemo(() => {
    if (!prices || !anatomyDate) return null
    return inspectTradingDay(prices, config, anatomyDate)
  }, [prices, config, anatomyDate])

  // Dynamic AI Committee Prompt reflecting current live config or default snapshot
  const activePrompt = useMemo(() => {
    if (liveResult) return buildCommitteePrompt(liveResult, tracker)
    return quant?.ai_committee_prompt ?? ''
  }, [liveResult, tracker, quant])

  const saveJournalEntry = () => {
    if (!liveResult) return
    const weightsSummary = Object.entries(liveResult.nextDayWeights)
      .filter(([, w]) => w > 0.005)
      .map(([k, w]) => `${k} ${(w * 100).toFixed(1)}%`)
      .join(' / ')
    const newEntry: JournalEntry = {
      id: `${Date.now()}`,
      date: liveResult.latestState.date,
      safetyMode: liveResult.latestState.safetyMode,
      weightsSummary,
      macroRegime: tracker?.current_regime?.label ?? latestBrief?.meta.regime_label ?? '宏观档案联动',
      note:
        journalNote.trim() ||
        (liveResult.latestState.safetyMode
          ? '熔断触发，模拟盘执行 100% SHY 避险观察。'
          : '按月频双动量 + 反波动率信号完成模拟调仓记录。'),
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    }
    const next = [newEntry, ...journalEntries].slice(0, 30)
    setJournalEntries(next)
    localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(next))
    setJournalNote('')
  }

  const deleteJournalEntry = (id: string) => {
    const next = journalEntries.filter((e) => e.id !== id)
    setJournalEntries(next)
    localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(next))
  }

  const exportJournalJson = () => {
    const blob = new Blob([JSON.stringify(journalEntries, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `quant-paper-journal-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePrompt)
      setCopiedPrompt(true)
      setTimeout(() => setCopiedPrompt(false), 2000)
    } catch {
      // Fallback ignored
    }
  }

  if (!quant || !prices || !liveResult) {
    return (
      <div className="editorial-card rounded-3xl p-8 text-center space-y-3">
        <Cpu className="w-10 h-10 mx-auto" style={{ color: 'var(--gold)' }} />
        <h2 className="font-serif-editorial text-xl font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
          个人量化终端尚未初始化数据
        </h2>
        <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--ink-muted)' }}>
          请在项目根目录运行 <code className="font-mono-num px-1.5 py-0.5 rounded bg-slate-500/15">python engine/quant_engine.py</code> 与{' '}
          <code className="font-mono-num px-1.5 py-0.5 rounded bg-slate-500/15">python engine/sync_web_data.py</code> 生成实盘回测缓存。
        </p>
      </div>
    )
  }

  const { latestState, latestAssets, nextDayWeights, metrics, benchmarkMetrics } = liveResult
  const noKsMetrics = noKsResult?.metrics ?? quant.summary_metrics.no_kill_switch

  const ddBufferPct = Math.max(0, Math.min(100, (latestState.distanceToKillSwitch / config.killSwitchDd) * 100))

  // Chart calculations for backtest view
  const eqArr = liveResult.equity
  const noKsArr = noKsResult?.equity ?? quant.series.no_ks_equity
  const benchArr = liveResult.benchmark
  const allEqVals = [...eqArr, ...noKsArr, ...benchArr]
  const minEq = Math.min(...allEqVals) * 0.94
  const maxEq = Math.max(...allEqVals) * 1.06

  const eqLine = buildSvgPolyline(eqArr, 720, 240, 44, 18, minEq, maxEq, true)
  const noKsLine = buildSvgPolyline(noKsArr, 720, 240, 44, 18, minEq, maxEq, true)
  const benchLine = buildSvgPolyline(benchArr, 720, 240, 44, 18, minEq, maxEq, true)

  const ddArr = liveResult.drawdown
  const benchDdArr = liveResult.benchmarkDrawdown
  const minDd = Math.min(...ddArr, ...benchDdArr, -0.05) * 1.08

  const ddLine = buildSvgPolyline(ddArr, 720, 140, 44, 12, minDd, 0, false)
  const benchDdLine = buildSvgPolyline(benchDdArr, 720, 140, 44, 12, minDd, 0, false)

  // Sampled indices for stacked weight chart (120 columns)
  const weightSamples = (() => {
    const n = liveResult.dates.length
    const count = 120
    const out: Array<{ idx: number; weights: number[] }> = []
    for (let s = 0; s < count; s++) {
      const idx = Math.min(n - 1, Math.round((s / (count - 1)) * (n - 1)))
      out.push({ idx, weights: liveResult.weights[idx] })
    }
    return out
  })()

  // Safety mode shading segments for SVG
  const safetyBands = (() => {
    const n = liveResult.safetyMode.length
    const bands: Array<{ x1: number; x2: number }> = []
    let start: number | null = null
    for (let i = 0; i < n; i++) {
      if (liveResult.safetyMode[i] && start === null) start = i
      if ((!liveResult.safetyMode[i] || i === n - 1) && start !== null) {
        const end = liveResult.safetyMode[i] ? i : i - 1
        const x1 = 44 + (start / Math.max(1, n - 1)) * (720 - 88)
        const x2 = 44 + (end / Math.max(1, n - 1)) * (720 - 88)
        bands.push({ x1, x2: Math.max(x1 + 1.5, x2) })
        start = null
      }
    }
    return bands
  })()

  const activeHoverIdx = hoverIdx !== null ? Math.min(liveResult.dates.length - 1, Math.max(0, hoverIdx)) : liveResult.dates.length - 1

  const subTabs: Array<{ key: QuantSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'signal', label: '今日信号 × 早报', icon: Activity },
    { key: 'backtest', label: '实时回测沙盘', icon: Sliders },
    { key: 'robustness', label: '盲测与参数高原', icon: Flame },
    { key: 'anatomy', label: '单日解剖显微镜', icon: Microscope },
    { key: 'learn', label: '学懂量化路线图', icon: GraduationCap },
  ]

  const applyPreset = (preset: 'v1' | 'defensive' | 'aggressive' | 'extended') => {
    if (preset === 'v1') setConfig(DEFAULT_QUANT_CONFIG)
    if (preset === 'defensive') {
      setConfig({
        ...DEFAULT_QUANT_CONFIG,
        shortMom: 63,
        longMom: 168,
        targetVol: 0.12,
        killSwitchDd: 0.12,
        cooldownDays: 20,
      })
    }
    if (preset === 'aggressive') {
      setConfig({
        ...DEFAULT_QUANT_CONFIG,
        shortMom: 42,
        longMom: 105,
        targetVol: 0.20,
        useKillSwitch: false,
      })
    }
    if (preset === 'extended') {
      setConfig({
        ...DEFAULT_QUANT_CONFIG,
        riskyTickers: ['QQQ', 'SPY', 'GLD', 'TLT', 'XLE', 'IWM'],
        topK: 3,
      })
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Quant Terminal Masthead */}
      <section
        className="rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden shadow-xl"
        style={{ background: 'var(--hero-bg)' }}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full blur-3xl opacity-25"
          style={{ background: '#10B981' }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-[#E6CFA0]">
              <span className="inline-flex items-center gap-1 font-bold">
                <Cpu className="w-3.5 h-3.5" /> PERSONAL QUANT LAB V1
              </span>
              <span className="opacity-60">•</span>
              <span className="font-mono-num">
                YAHOO REAL DATA {quant.data_range.backtest_start} ~ {latestState.date}
              </span>
            </div>
            <h1 className="font-serif-editorial text-xl sm:text-2xl font-bold m-0 text-white">
              我的美股双动量量化系统 · 与《股神成长日记》双引擎共振
            </h1>
            <p className="text-xs text-slate-300/90 m-0 leading-relaxed">
              严格零未来函数（T日算信号 → T+1生效扣 10bps 滑点），把你的 Notebook 策略变成随时可调参、可解剖、可结合每日早报做模拟决策的私人量化终端。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="rounded-2xl px-3.5 py-2 border backdrop-blur-sm"
              style={{
                background: latestState.safetyMode ? 'rgba(244,63,94,0.18)' : 'rgba(16,185,129,0.18)',
                borderColor: latestState.safetyMode ? 'rgba(244,63,94,0.45)' : 'rgba(16,185,129,0.45)',
              }}
            >
              <div className="text-[10px] uppercase tracking-wider text-white/75">当前风控模式</div>
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                {latestState.safetyMode ? (
                  <>
                    <ShieldAlert className="w-4 h-4 text-rose-300" />
                    熔断避险中（100% {config.safeTicker}）
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                    正常运行（{config.riskyTickers.length} 标的轮动）
                  </>
                )}
              </div>
            </div>
            <div className="rounded-2xl px-3.5 py-2 bg-white/10 border border-white/15">
              <div className="text-[10px] uppercase tracking-wider text-white/75">策略夏普 / 最大回撤</div>
              <div className="font-mono-num text-xs sm:text-sm font-bold text-[#F6DFA8] mt-0.5">
                {fmtNum(metrics.sharpe)} / {fmtPct(metrics.max_dd)}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="relative z-10 mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {subTabs.map((t) => {
            const Icon = t.icon
            const active = subTab === t.key
            return (
              <button
                key={t.key}
                onClick={() => setSubTab(t.key)}
                className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                style={{
                  background: active ? '#E0B45A' : 'rgba(255,255,255,0.1)',
                  color: active ? '#0F243E' : '#F8FAFC',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            )
          })}
        </div>
      </section>

      {/* ============================================================
          SUB-TAB 1: 今日信号 × 早报联动
         ============================================================ */}
      {subTab === 'signal' && (
        <div className="space-y-5">
          {/* Status + Macro Bridge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Kill Switch Gauge & Next-Day Target Allocation */}
            <div className="lg:col-span-7 editorial-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                    NEXT SESSION TARGET · 美东收盘 {latestState.date} 算得
                  </span>
                  <h3 className="text-base sm:text-lg font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                    明日（T+1）模型目标仓位与熔断水位表
                  </h3>
                </div>
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold"
                  style={{
                    background: latestState.safetyMode ? 'var(--bear-soft)' : 'var(--bull-soft)',
                    color: latestState.safetyMode ? 'var(--bear)' : 'var(--bull)',
                  }}
                >
                  {latestState.safetyMode
                    ? `⚠️ 避险已持续 ${latestState.daysInSafety} 天`
                    : '🟢 双动量正常巡航'}
                </span>
              </div>

              {/* 60-Day Drawdown Buffer Gauge */}
              <div className="rounded-xl p-3.5 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">
                    <GlossaryText text="NoFx 60日滚动回撤与熔断红线距离" />
                  </span>
                  <span className="font-mono-num font-bold" style={{ color: latestState.recent60dDd <= -config.killSwitchDd ? 'var(--bear)' : 'var(--ink-navy)' }}>
                    当前 {fmtPct(latestState.recent60dDd)} / 红线 -{fmtPct(config.killSwitchDd)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden bg-slate-400/20">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, ddBufferPct)}%`,
                      background:
                        latestState.safetyMode
                          ? 'var(--bear)'
                          : ddBufferPct < 30
                            ? 'var(--warn)'
                            : 'var(--bull)',
                    }}
                  />
                </div>
                <div className="flex flex-wrap justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  <span>
                    {latestState.safetyMode
                      ? `解锁条件：冷静期 ≥ ${config.cooldownDays} 天（当前 ${latestState.daysInSafety} 天）+ SPY ($${latestState.spyClose.toFixed(1)}) > SMA50 ($${latestState.spySma50.toFixed(1)}) 且 20日动量 > 0（当前 ${fmtPct(latestState.spyMom20, true)}）`
                      : `距离触发 -${(config.killSwitchDd * 100).toFixed(0)}% 熔断还有 ${fmtPct(latestState.distanceToKillSwitch)} 缓冲`}
                  </span>
                </div>
              </div>

              {/* Asset Signal Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--surface-border)', color: 'var(--ink-muted)' }}>
                      <th className="py-2 pr-2">标的</th>
                      <th className="py-2 px-2 text-right">最新价</th>
                      <th className="py-2 px-2 text-right">3M动量</th>
                      <th className="py-2 px-2 text-right">6M动量</th>
                      <th className="py-2 px-2 text-right">复合得分</th>
                      <th className="py-2 px-2 text-right">60日波动</th>
                      <th className="py-2 pl-2 text-right">明日目标</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestAssets.map((a) => (
                      <tr key={a.ticker} className="border-b last:border-b-0" style={{ borderColor: 'var(--surface-border)' }}>
                        <td className="py-2.5 pr-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: ASSET_COLORS[a.ticker] ?? 'var(--info)' }}
                            />
                            <div>
                              <div className="font-mono-num font-bold" style={{ color: 'var(--ink-navy)' }}>
                                {a.ticker}
                              </div>
                              <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                                {a.reason}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-num">${a.price.toFixed(2)}</td>
                        <td className="py-2.5 px-2 text-right font-mono-num" style={{ color: a.mom_3m >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
                          {fmtPct(a.mom_3m, true)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-num" style={{ color: a.mom_6m >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
                          {fmtPct(a.mom_6m, true)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-num font-bold" style={{ color: a.mom_score > 0 ? 'var(--bull)' : 'var(--bear)' }}>
                          {fmtPct(a.mom_score, true)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-num">{fmtPct(a.ann_vol)}</td>
                        <td className="py-2.5 pl-2 text-right font-mono-num font-bold" style={{ color: a.selected ? 'var(--gold)' : 'var(--ink-muted)' }}>
                          {(a.target_weight * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                    <tr style={{ background: 'var(--bg-subtle)' }}>
                      <td className="py-2.5 pr-2 font-bold" colSpan={6}>
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: ASSET_COLORS.SHY }} />
                          SHY（1–3年短期美债现金停泊垫）
                        </span>
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono-num font-bold" style={{ color: 'var(--ink-navy)' }}>
                        {((nextDayWeights[config.safeTicker] ?? 0) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Macro Brief Cross-Check Card */}
            <div className="lg:col-span-5 editorial-card rounded-2xl p-5 space-y-3.5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                  MACRO × QUANT BRIDGE · 股神成长日记联动校验
                </div>
                <h3 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                  定量算术与买方早报交叉印证
                </h3>
                <div className="rounded-xl p-3.5 space-y-2 text-xs" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="font-bold" style={{ color: 'var(--ink-navy)' }}>
                    {tracker?.current_regime?.label ?? latestBrief?.meta.regime_label}
                  </div>
                  <div style={{ color: 'var(--ink-muted)' }}>
                    {tracker?.current_regime?.risk_appetite ?? latestBrief?.meta.risk_appetite}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono-num text-[11px]">
                    <div className="rounded-lg p-2" style={{ background: 'var(--bg-elevated)' }}>
                      <span style={{ color: 'var(--ink-muted)' }}>10Y美债：</span>
                      <strong>{tracker?.current_regime?.macro_anchors?.us10y ?? '4.93%'}</strong>
                    </div>
                    <div className="rounded-lg p-2" style={{ background: 'var(--bg-elevated)' }}>
                      <span style={{ color: 'var(--ink-muted)' }}>VIX：</span>
                      <strong>{tracker?.current_regime?.macro_anchors?.vix ?? '23.95'}</strong>
                    </div>
                  </div>
                </div>

                <div
                  className="rounded-xl p-3.5 text-xs leading-relaxed"
                  style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}
                >
                  <strong style={{ color: 'var(--gold)' }}>💡 量化 × 宏观共振解读：</strong>
                  <GlossaryText
                    text={
                      latestState.safetyMode
                        ? '早报连续两日预警「10年期美债收益率逼近 5% + VIX 恐慌指数反升背离 + 强美元抽水」，而量化模型也已触发 60日滚动回撤熔断且四大资产复合动量全数转负，双方共同指向「持现金 SHY 防御，绝不盲目抄底」。'
                        : '当前量化模型未触及熔断且存在正动量领涨资产，结合早报判断宏观风向与动量方向是否一致——若 VIX 高企或美债逼近红线，需严格按目标波动率控仓，不额外加杠杆。'
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => onJumpToLesson('L32')}
                  className="rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  style={{ background: 'var(--bg-subtle)', color: 'var(--ink-navy)' }}
                >
                  <BookOpen className="w-3.5 h-3.5" /> 学懂双动量原理 (L32)
                </button>
                <button
                  onClick={() => onJumpToLesson('L34')}
                  className="rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> 复盘熔断权衡 (L34)
                </button>
              </div>
            </div>
          </div>

          {/* 4-Role AI Risk Committee Prompt + Paper Trading Journal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 editorial-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                    TRADINGAGENTS × AI-HEDGE-FUND 闭环
                  </span>
                  <h3 className="text-base font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                    四角色 AI 投委会风控辩论指令
                  </h3>
                </div>
                <button
                  onClick={copyPrompt}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
                  style={{ background: copiedPrompt ? 'var(--bull)' : 'var(--gold)' }}
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPrompt ? '已复制指令' : '一键复制发给 AI'}
                </button>
              </div>
              <pre
                className="rounded-xl p-3.5 text-[11px] leading-relaxed overflow-auto max-h-64 whitespace-pre-wrap font-sans m-0"
                style={{ background: 'var(--bg-subtle)', color: 'var(--ink)' }}
              >
                {activePrompt}
              </pre>
            </div>

            <div className="lg:col-span-6 editorial-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--bull)' }}>
                    PAPER TRADING LOG · 剥离结果偏见
                  </span>
                  <h3 className="text-base font-bold m-0 mt-0.5 flex items-center gap-1.5" style={{ color: 'var(--ink-navy)' }}>
                    <NotebookPen className="w-4 h-4" /> 个人模拟盘调仓日记
                  </h3>
                </div>
                {journalEntries.length > 0 && (
                  <button
                    onClick={exportJournalJson}
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                    style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                  >
                    <Download className="w-3.5 h-3.5" /> 导出 JSON
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  placeholder="写下你的判断依据或证伪红线（留空将自动带入模型结论）..."
                  className="flex-1 rounded-xl px-3 py-2 text-xs outline-none"
                  style={{
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--surface-border)',
                    color: 'var(--ink)',
                  }}
                />
                <button
                  onClick={saveJournalEntry}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer shrink-0"
                  style={{ background: 'var(--ink-navy)' }}
                >
                  记录本期模拟信号
                </button>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {journalEntries.length === 0 ? (
                  <div className="rounded-xl p-4 text-center text-xs" style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}>
                    暂无模拟盘记录。点击右上角按钮即可把本期「{latestState.date}」信号与早报周期锚定归档，方便月底复盘（L30 / L35）。
                  </div>
                ) : (
                  journalEntries.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl p-3 text-xs space-y-1"
                      style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold" style={{ color: 'var(--ink-navy)' }}>
                            {item.date}
                          </span>
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{
                              background: item.safetyMode ? 'var(--bear-soft)' : 'var(--bull-soft)',
                              color: item.safetyMode ? 'var(--bear)' : 'var(--bull)',
                            }}
                          >
                            {item.weightsSummary}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteJournalEntry(item.id)}
                          className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                          title="删除此记录"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div style={{ color: 'var(--ink)' }}>{item.note}</div>
                      <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                        宏观锚：{item.macroRegime} · 记录于 {item.createdAt}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          SUB-TAB 2: 实时回测沙盘
         ============================================================ */}
      {subTab === 'backtest' && (
        <div className="space-y-5">
          {/* Controls Panel */}
          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                  LIVE BROWSER ENGINE · 100% 实盘 2,995 天即时重算
                </span>
                <h3 className="text-base sm:text-lg font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                  自由调参 & 机制开关实验台
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['v1', 'V1 经典默认'],
                  ['defensive', '稳健低波版'],
                  ['aggressive', '激进进攻(关熔断)'],
                  ['extended', '早报 7-ETF 扩展池'],
                ].map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => applyPreset(k as 'v1' | 'defensive' | 'aggressive' | 'extended')}
                    className="rounded-xl px-2.5 py-1.5 text-[11px] font-bold cursor-pointer transition"
                    style={{ background: 'var(--bg-subtle)', color: 'var(--ink-navy)', border: '1px solid var(--surface-border)' }}
                  >
                    {label}
                  </button>
                ))}
                <button
                  onClick={() => setConfig(DEFAULT_QUANT_CONFIG)}
                  className="rounded-xl px-2.5 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                >
                  <RotateCcw className="w-3 h-3" /> 重置
                </button>
              </div>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>长周期动量窗口</span>
                  <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>{config.longMom} 日</span>
                </div>
                <input
                  type="range"
                  min={63}
                  max={252}
                  step={21}
                  value={config.longMom}
                  onChange={(e) => setConfig((c) => ({ ...c, longMom: Number(e.target.value) }))}
                  className="apex-slider"
                />
              </div>

              <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>短周期动量窗口</span>
                  <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>{config.shortMom} 日</span>
                </div>
                <input
                  type="range"
                  min={21}
                  max={126}
                  step={21}
                  value={config.shortMom}
                  onChange={(e) => setConfig((c) => ({ ...c, shortMom: Number(e.target.value) }))}
                  className="apex-slider"
                />
              </div>

              <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>目标年化波动率上限</span>
                  <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>{(config.targetVol * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={30}
                  step={1}
                  value={Math.round(config.targetVol * 100)}
                  onChange={(e) => setConfig((c) => ({ ...c, targetVol: Number(e.target.value) / 100 }))}
                  className="apex-slider"
                />
              </div>

              <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>NoFx 熔断回撤红线</span>
                  <span className="font-mono-num font-bold" style={{ color: 'var(--bear)' }}>-{(config.killSwitchDd * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={22}
                  step={1}
                  value={Math.round(config.killSwitchDd * 100)}
                  onChange={(e) => setConfig((c) => ({ ...c, killSwitchDd: Number(e.target.value) / 100 }))}
                  className="apex-slider"
                />
              </div>

              <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>熔断冷静期 + 持仓数 Top K</span>
                  <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>
                    {config.cooldownDays}天 / Top {config.topK}
                  </span>
                </div>
                <div className="flex gap-2 items-center">
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={5}
                    value={config.cooldownDays}
                    onChange={(e) => setConfig((c) => ({ ...c, cooldownDays: Number(e.target.value) }))}
                    className="apex-slider"
                  />
                  <select
                    value={config.topK}
                    onChange={(e) => setConfig((c) => ({ ...c, topK: Number(e.target.value) }))}
                    className="rounded-lg px-2 py-1 text-xs font-mono-num font-bold"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--surface-border)', color: 'var(--ink)' }}
                  >
                    <option value={1}>K=1</option>
                    <option value={2}>K=2</option>
                    <option value={3}>K=3</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>单边交易成本（佣金+滑点）</span>
                  <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>
                    {(config.feeRate * 10000).toFixed(0)} bps ({(config.feeRate * 100).toFixed(2)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={5}
                  value={Math.round(config.feeRate * 10000)}
                  onChange={(e) => setConfig((c) => ({ ...c, feeRate: Number(e.target.value) / 10000 }))}
                  className="apex-slider"
                />
              </div>
            </div>

            {/* 4 Mechanism Educational Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                {
                  key: 'useAbsoluteMom' as const,
                  label: '绝对动量滤网 (>0)',
                  desc: '全弱时全仓躲进 SHY',
                  danger: false,
                },
                {
                  key: 'useInvVol' as const,
                  label: '反波动率 + 目标波动控仓',
                  desc: '1/σ 配权 + 波动封顶留现金',
                  danger: false,
                },
                {
                  key: 'useKillSwitch' as const,
                  label: 'NoFx 熔断器',
                  desc: `已触发 ${liveResult.killSwitchTriggers} 次`,
                  danger: false,
                },
                {
                  key: 'cheatLookahead' as const,
                  label: '🚨 未来函数作弊演示',
                  desc: '开启即偷看当日收盘价！',
                  danger: true,
                },
              ].map((t) => {
                const on = config[t.key]
                return (
                  <button
                    key={t.key}
                    onClick={() => setConfig((c) => ({ ...c, [t.key]: !c[t.key] }))}
                    className="rounded-xl p-3 text-left transition cursor-pointer"
                    style={{
                      background: on
                        ? t.danger
                          ? 'var(--bear-soft)'
                          : 'var(--bull-soft)'
                        : 'var(--bg-subtle)',
                      border: `1.5px solid ${
                        on
                          ? t.danger
                            ? 'var(--bear)'
                            : 'var(--bull)'
                          : 'var(--surface-border)'
                      }`,
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span style={{ color: on ? (t.danger ? 'var(--bear)' : 'var(--bull)') : 'var(--ink-navy)' }}>
                        {t.label}
                      </span>
                      <span className="font-mono-num text-[10px]">{on ? 'ON' : 'OFF'}</span>
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {t.desc}
                    </div>
                  </button>
                )
              })}
            </div>

            {config.cheatLookahead && (
              <div
                className="rounded-xl p-3 text-xs flex items-start gap-2"
                style={{ background: 'var(--bear-soft)', border: '1px solid rgba(244,63,94,0.35)', color: 'var(--bear)' }}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>未来函数作弊警报（L31 教学演示）：</strong>
                  你当前允许策略用「今天 16:00 才算出来的权重」去吃「今天全天的涨跌幅」，所以净值和夏普瞬间暴涨成虚假神线——实盘中绝对不可能做到，务必关闭此开关！
                </div>
              </div>
            )}
          </div>

          {/* 3-Panel Interactive Charts */}
          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm sm:text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                  机构级三联净值体检图（对数净值 · 水下回撤 · 动态仓位）
                </h4>
                <div className="text-[11px] mt-0.5 font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                  悬停或拖动查看任意交易日：{liveResult.dates[activeHoverIdx]} · 策略净值 {eqArr[activeHoverIdx].toFixed(2)}x · 无熔断{' '}
                  {noKsArr[activeHoverIdx].toFixed(2)}x · SPY {benchArr[activeHoverIdx].toFixed(2)}x
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1"><span className="w-3 h-0.5 bg-[#1A73E8] inline-block" /> 当前策略</span>
                <span className="inline-flex items-center gap-1"><span className="w-3 h-0.5 bg-[#10B981] inline-block" /> 无熔断对照</span>
                <span className="inline-flex items-center gap-1"><span className="w-3 h-0.5 bg-[#64748B] inline-block" /> SPY 基准</span>
                <span className="inline-flex items-center gap-1"><span className="w-3 h-2.5 bg-rose-500/20 inline-block rounded-xs" /> 熔断避险区</span>
              </div>
            </div>

            {/* Chart 1: Log Equity */}
            <div className="rounded-2xl p-3" style={{ background: 'var(--bg-subtle)' }}>
              <svg
                viewBox="0 0 720 240"
                className="w-full h-auto cursor-crosshair"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const relX = ((e.clientX - rect.left) / rect.width) * 720
                  const ratio = Math.min(1, Math.max(0, (relX - 44) / (720 - 88)))
                  setHoverIdx(Math.round(ratio * (liveResult.dates.length - 1)))
                }}
                onMouseLeave={() => setHoverIdx(null)}
              >
                {safetyBands.map((b, idx) => (
                  <rect key={idx} x={b.x1} y={18} width={b.x2 - b.x1} height={204} fill="rgba(244,63,94,0.12)" />
                ))}
                <line x1={44} y1={18} x2={676} y2={18} stroke="var(--surface-border)" strokeDasharray="3,3" />
                <line x1={44} y1={120} x2={676} y2={120} stroke="var(--surface-border)" strokeDasharray="3,3" />
                <line x1={44} y1={222} x2={676} y2={222} stroke="var(--surface-border)" />

                <text x={8} y={24} fontSize={9.5} fill="var(--ink-muted)" fontFamily="monospace">{maxEq.toFixed(1)}x</text>
                <text x={8} y={224} fontSize={9.5} fill="var(--ink-muted)" fontFamily="monospace">{minEq.toFixed(1)}x</text>

                <polyline fill="none" stroke="#64748B" strokeWidth={1.6} opacity={0.75} points={benchLine} />
                <polyline fill="none" stroke="#10B981" strokeWidth={1.6} strokeDasharray="5,4" points={noKsLine} />
                <polyline fill="none" stroke="#1A73E8" strokeWidth={2.5} points={eqLine} />

                {/* Hover line */}
                {(() => {
                  const hx = 44 + (activeHoverIdx / Math.max(1, liveResult.dates.length - 1)) * (720 - 88)
                  return <line x1={hx} y1={18} x2={hx} y2={222} stroke="var(--gold)" strokeWidth={1.2} strokeDasharray="3,3" />
                })()}
              </svg>

              {/* Chart 2: Underwater Drawdown */}
              <svg viewBox="0 0 720 140" className="w-full h-auto mt-1">
                <line x1={44} y1={12} x2={676} y2={12} stroke="var(--surface-border-strong)" />
                <text x={6} y={18} fontSize={9.5} fill="var(--ink-muted)" fontFamily="monospace">0%</text>
                <text x={6} y={128} fontSize={9.5} fill="var(--bear)" fontFamily="monospace">{(minDd * 100).toFixed(0)}%</text>
                <polyline fill="none" stroke="#94A3B8" strokeWidth={1.3} opacity={0.7} points={benchDdLine} />
                <polyline fill="none" stroke="#1A73E8" strokeWidth={2} points={ddLine} />
              </svg>

              {/* Chart 3: Dynamic Stacked Weights */}
              <svg viewBox="0 0 720 120" className="w-full h-auto mt-1">
                {weightSamples.map((sample, colIdx) => {
                  const barW = (720 - 88) / weightSamples.length + 0.5
                  const x = 44 + colIdx * ((720 - 88) / weightSamples.length)
                  let cumY = 104
                  return (
                    <g key={colIdx}>
                      {sample.weights.map((w, aIdx) => {
                        if (w <= 0.001) return null
                        const h = w * 92
                        cumY -= h
                        const tk = liveResult.tickers[aIdx]
                        return (
                          <rect
                            key={tk}
                            x={x}
                            y={cumY}
                            width={barW}
                            height={h}
                            fill={ASSET_COLORS[tk] ?? '#64748B'}
                            opacity={0.88}
                          />
                        )
                      })}
                    </g>
                  )
                })}
              </svg>
              <div className="flex flex-wrap justify-center gap-3 text-[11px] pt-1">
                {liveResult.tickers.map((tk) => (
                  <span key={tk} className="inline-flex items-center gap-1 font-mono-num">
                    <span className="w-2.5 h-2.5 rounded-xs" style={{ background: ASSET_COLORS[tk] ?? '#64748B' }} />
                    {tk}
                  </span>
                ))}
              </div>
            </div>

            {/* 9-Metric Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--surface-border)', color: 'var(--ink-muted)' }}>
                    <th className="py-2 pr-2">核心绩效指标</th>
                    <th className="py-2 px-2 text-right">当前沙盘策略</th>
                    <th className="py-2 px-2 text-right">无熔断对照</th>
                    <th className="py-2 pl-2 text-right">SPY 买入持有基准</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ['总收益 Total Return', 'total_return', 'pct'],
                      ['年化收益 CAGR', 'cagr', 'pct'],
                      ['年化波动 Ann. Vol', 'ann_vol', 'pct'],
                      ['夏普比率 Sharpe', 'sharpe', 'num'],
                      ['索提诺 Sortino', 'sortino', 'num'],
                      ['最大回撤 Max Drawdown', 'max_dd', 'pct'],
                      ['卡玛比率 Calmar', 'calmar', 'num'],
                      ['月胜率 Win Rate', 'monthly_win_rate', 'pct'],
                      ['年单边换手 Turnover', 'ann_turnover', 'pct'],
                    ] as Array<[string, keyof QuantMetrics, 'pct' | 'num']>
                  ).map(([label, key, kind]) => (
                    <tr key={key} className="border-b last:border-b-0" style={{ borderColor: 'var(--surface-border)' }}>
                      <td className="py-2 pr-2 font-semibold">
                        <GlossaryText text={label} />
                      </td>
                      <td className="py-2 px-2 text-right font-mono-num font-bold" style={{ color: 'var(--gold)' }}>
                        {kind === 'pct' ? fmtPct(metrics[key]) : fmtNum(metrics[key])}
                      </td>
                      <td className="py-2 px-2 text-right font-mono-num">
                        {kind === 'pct' ? fmtPct(noKsMetrics[key]) : fmtNum(noKsMetrics[key])}
                      </td>
                      <td className="py-2 pl-2 text-right font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                        {kind === 'pct' ? fmtPct(benchmarkMetrics[key]) : fmtNum(benchmarkMetrics[key])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          SUB-TAB 3: 盲测与参数高原
         ============================================================ */}
      {subTab === 'robustness' && (
        <div className="space-y-5">
          {/* IS vs OOS Comparison */}
          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                OUT-OF-SAMPLE STRESS TEST · L35 反过拟合第一关
              </span>
              <h3 className="text-base sm:text-lg font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                样本内（2015–2021 低利率牛市）vs 样本外盲测（2022–至今高利率剧震）
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: '样本内开发期 (In-Sample: 2015–2021)',
                  strat: quant.oos_validation.in_sample.strategy,
                  spy: quant.oos_validation.in_sample.spy,
                },
                {
                  title: '样本外盲测期 (Out-of-Sample: 2022–至今)',
                  strat: quant.oos_validation.out_of_sample.strategy,
                  spy: quant.oos_validation.out_of_sample.spy,
                },
              ].map((block) => (
                <div key={block.title} className="rounded-2xl p-4 space-y-3" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--ink-navy)' }}>{block.title}</div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl p-2.5" style={{ background: 'var(--bg-elevated)' }}>
                      <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>策略夏普 / SPY</div>
                      <div className="font-mono-num text-sm font-bold mt-0.5" style={{ color: 'var(--gold)' }}>
                        {block.strat.sharpe.toFixed(2)} / {block.spy.sharpe.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-xl p-2.5" style={{ background: 'var(--bg-elevated)' }}>
                      <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>策略年化 / SPY</div>
                      <div className="font-mono-num text-sm font-bold mt-0.5">
                        {fmtPct(block.strat.cagr)} / {fmtPct(block.spy.cagr)}
                      </div>
                    </div>
                    <div className="rounded-xl p-2.5" style={{ background: 'var(--bg-elevated)' }}>
                      <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>最大回撤 / SPY</div>
                      <div className="font-mono-num text-sm font-bold mt-0.5" style={{ color: 'var(--bull)' }}>
                        {fmtPct(block.strat.max_dd)} / {fmtPct(block.spy.max_dd)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5x5 VectorBT-style Parameter Plateau Heatmap */}
          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                  25-GRID PARAMETER PLATEAU · 点击任意格查看并应用参数
                </span>
                <h3 className="text-base sm:text-lg font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                  VectorBT 风格 5×5 参数高原热力图（长动量天数 × NoFx 熔断红线）
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1.5 text-center text-xs">
                <thead>
                  <tr style={{ color: 'var(--ink-muted)' }}>
                    <th className="p-2 text-left">长动量 \ 熔断阈值</th>
                    {quant.heatmap.ks_dd_grid.map((ks) => (
                      <th key={ks} className="p-2 font-mono-num">
                        -{(ks * 100).toFixed(0)}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {quant.heatmap.long_mom_grid.map((lm) => (
                    <tr key={lm}>
                      <td className="p-2 text-left font-mono-num font-bold" style={{ color: 'var(--ink-navy)' }}>
                        {lm} 日 (短={Math.max(21, Math.floor(lm / 2))})
                      </td>
                      {quant.heatmap.ks_dd_grid.map((ks) => {
                        const cell = quant.heatmap.cells.find(
                          (c) => c.long_mom === lm && Math.abs(c.kill_switch_dd - ks) < 1e-4
                        )
                        if (!cell) return <td key={ks} />
                        const cellKey = `${lm}-${ks}`
                        const isSelected = selectedHeatmapKey === cellKey
                        const intensity = Math.min(1, Math.max(0.15, (cell.sharpe - 0.3) / 0.35))
                        return (
                          <td key={ks}>
                            <button
                              onClick={() => setSelectedHeatmapKey(cellKey)}
                              className="w-full rounded-xl p-2.5 transition cursor-pointer"
                              style={{
                                background: `rgba(13, 122, 95, ${intensity.toFixed(2)})`,
                                color: intensity > 0.45 ? '#FFFFFF' : 'var(--ink-navy)',
                                outline: isSelected ? '2.5px solid var(--gold)' : 'none',
                              }}
                            >
                              <div className="font-mono-num text-sm font-bold">{cell.sharpe.toFixed(2)}</div>
                              <div className="font-mono-num text-[10px] opacity-85">
                                回撤 {fmtPct(cell.max_dd)}
                              </div>
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(() => {
              const chosen = quant.heatmap.cells.find(
                (c) => `${c.long_mom}-${c.kill_switch_dd}` === selectedHeatmapKey
              )
              if (!chosen) return null
              return (
                <div
                  className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                  style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}
                >
                  <div className="text-xs space-y-1">
                    <div className="font-bold" style={{ color: 'var(--ink-navy)' }}>
                      选中参数组合：长动量 {chosen.long_mom} 日 / 短动量 {chosen.short_mom} 日 / 熔断 -{(chosen.kill_switch_dd * 100).toFixed(0)}%
                    </div>
                    <div className="font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                      夏普 {chosen.sharpe.toFixed(2)} · 年化 {fmtPct(chosen.cagr)} · 最大回撤 {fmtPct(chosen.max_dd)} · 熔断触发 {chosen.kill_switch_triggers} 次
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setConfig((c) => ({
                        ...c,
                        longMom: chosen.long_mom,
                        shortMom: chosen.short_mom,
                        killSwitchDd: chosen.kill_switch_dd,
                        useKillSwitch: true,
                      }))
                      setSubTab('backtest')
                    }}
                    className="rounded-xl px-4 py-2 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ background: 'var(--gold)' }}
                  >
                    <Play className="w-3.5 h-3.5" /> 一键应用到回测沙盘
                  </button>
                </div>
              )
            })()}
          </div>
        </div>
      )}

      {/* ============================================================
          SUB-TAB 4: 单日解剖显微镜 (Step A → Step B → Step C → Step D)
         ============================================================ */}
      {subTab === 'anatomy' && (
        <div className="space-y-5">
          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                  CODE ANATOMY MICROSCOPE · 逐日数学拆解
                </span>
                <h3 className="text-base sm:text-lg font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                  单日解剖显微镜：亲眼看懂 Notebook 第 175–245 行的每一步计算
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['2020-03-16', '2020-03 疫情熔断'],
                  ['2022-06-30', '2022-06 股债双杀调仓'],
                  ['2023-03-31', '2023-03 AI牛市月末'],
                  [quant.latest_signal.date, '最新交易日'],
                ].map(([d, label]) => {
                  const target =
                    prices.dates.find((x) => x >= d) ?? prices.dates[prices.dates.length - 1]
                  return (
                    <button
                      key={label}
                      onClick={() => setAnatomyDate(target)}
                      className="rounded-xl px-2.5 py-1.5 text-[11px] font-bold cursor-pointer"
                      style={{
                        background: anatomyDate === target ? 'var(--gold)' : 'var(--bg-subtle)',
                        color: anatomyDate === target ? '#FFFFFF' : 'var(--ink-navy)',
                      }}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Scrubber across all backtest dates */}
            <div className="rounded-xl p-3.5 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
              <div className="flex justify-between text-xs">
                <span className="font-semibold">拖动时间轴选取任意历史交易日</span>
                <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>
                  {anatomyDate} {anatomyDetail?.isMonthEnd ? '· 📅 月末调仓日' : ''}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={liveResult.dates.length - 1}
                value={Math.max(0, liveResult.dates.indexOf(anatomyDate))}
                onChange={(e) => setAnatomyDate(liveResult.dates[Number(e.target.value)])}
                className="apex-slider"
              />
            </div>

            {anatomyDetail && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Step A */}
                <div className="rounded-2xl p-4 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--bull)' }}>
                    Step A · 吃昨日锁定权重收益（零未来函数）
                  </div>
                  <div className="text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                    port_net_ret = dot(curr_w, day_r) - pending_cost
                  </div>
                  <div className="text-xs space-y-1">
                    <div>
                      昨日锁定权重：
                      <span className="font-mono-num font-semibold ml-1">
                        {Object.entries(anatomyDetail.stepA.lockedWeights)
                          .filter(([, w]) => w > 0.005)
                          .map(([k, w]) => `${k} ${(w * 100).toFixed(1)}%`)
                          .join(' | ')}
                      </span>
                    </div>
                    <div className="font-mono-num">
                      毛收益 {fmtPct(anatomyDetail.stepA.grossReturn, true)} - 摩擦 {fmtPct(anatomyDetail.stepA.pendingCostPaid)} ={' '}
                      <strong style={{ color: anatomyDetail.stepA.netReturn >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
                        净收益 {fmtPct(anatomyDetail.stepA.netReturn, true)}
                      </strong>
                    </div>
                    <div className="font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                      净值：{anatomyDetail.stepA.equityBefore.toFixed(4)} → {anatomyDetail.stepA.equityAfter.toFixed(4)}
                    </div>
                  </div>
                </div>

                {/* Step B */}
                <div className="rounded-2xl p-4 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--info)' }}>
                    Step B · 收盘涨跌导致的自然权重漂移
                  </div>
                  <div className="text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                    w_after_close = curr_w * (1 + day_r) / sum(...)
                  </div>
                  <div className="text-xs font-mono-num">
                    收盘漂移后真实比例：
                    <div className="mt-1 font-semibold">
                      {Object.entries(anatomyDetail.stepB.driftedWeights)
                        .filter(([, w]) => w > 0.005)
                        .map(([k, w]) => `${k} ${(w * 100).toFixed(2)}%`)
                        .join(' | ')}
                    </div>
                  </div>
                </div>

                {/* Step C */}
                <div className="rounded-2xl p-4 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--bear)' }}>
                    Step C · 更新 NoFx 60日熔断状态（仅影响 T+1）
                  </div>
                  <div className="text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                    recent_dd = equity[t] / max(equity[t-60 : t+1]) - 1
                  </div>
                  <div className="text-xs space-y-1 font-mono-num">
                    <div>
                      60日最高净值 {anatomyDetail.stepC.recentPeak60d.toFixed(4)} → 当日滚动回撤{' '}
                      <strong>{fmtPct(anatomyDetail.stepC.recentDd60d)}</strong>（红线 {fmtPct(anatomyDetail.stepC.killSwitchThreshold)}）
                    </div>
                    <div>
                      SPY 收盘 ${anatomyDetail.stepC.spyClose.toFixed(2)} vs SMA50 ${anatomyDetail.stepC.spySma50.toFixed(2)} · 20日动量{' '}
                      {fmtPct(anatomyDetail.stepC.spyMom20, true)}
                    </div>
                    <div>
                      熔断状态：
                      <strong>
                        {anatomyDetail.stepC.safetyModeAfter ? '⚠️ 处于安全避险模式' : '🟢 正常模式'}
                      </strong>
                      {anatomyDetail.exitedSafetyToday ? '（🎉 今日解除熔断并触发再平衡！）' : ''}
                    </div>
                  </div>
                </div>

                {/* Step D */}
                <div className="rounded-2xl p-4 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                    Step D · 决定明日（T+1）目标权重与预扣成本
                  </div>
                  <div className="text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                    {anatomyDetail.isRebalanceDay
                      ? '📅 今日触发调仓：按得分排序 + 1/σ 反波动率 + 目标波动率缩放'
                      : '⏸️ 非调仓日：沿用收盘漂移权重（零无效换手）'}
                  </div>
                  <div className="text-xs space-y-1 font-mono-num">
                    <div>
                      明日目标：
                      <strong>
                        {Object.entries(anatomyDetail.stepD.nextWeights)
                          .filter(([, w]) => w > 0.005)
                          .map(([k, w]) => `${k} ${(w * 100).toFixed(1)}%`)
                          .join(' | ')}
                      </strong>
                    </div>
                    <div>
                      单边换手 {fmtPct(anatomyDetail.stepD.oneWayTurnover)} → 明日预扣滑点 {fmtPct(anatomyDetail.stepD.nextPendingCost)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          SUB-TAB 5: 学懂量化路线图
         ============================================================ */}
      {subTab === 'learn' && (
        <div className="space-y-4">
          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                QUANT MASTERY PATH · 把代码真正读懂用活
              </span>
              <h3 className="text-base sm:text-lg font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
                你的「5 课吃透个人量化系统」实战课程表（M7: L31–L35）
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                {
                  id: 'L31',
                  title: '零未来函数与交易摩擦',
                  summary: '搞懂为什么不能用今天收盘信号赚今天收益，学会查单边换手率与 10bps 滑点损耗。',
                },
                {
                  id: 'L32',
                  title: '双动量引擎：相对排名 × 绝对滤网',
                  summary: '拆解 3M+6M 复合得分如何抓牛市主线，以及 >0 门槛如何在 2022/2026 跌势退进 SHY。',
                },
                {
                  id: 'L33',
                  title: '反波动率与 15% 目标波动率控仓',
                  summary: '用数学 1/σ 均衡科技股与黄金的风险，不再靠拍脑袋决定买几成仓。',
                },
                {
                  id: 'L34',
                  title: 'NoFx 熔断器与冷静期权衡',
                  summary: '直面 2015–2026 真实对照数据，理解「-10% 止损」为何触发 17 次并带来踏空成本。',
                },
                {
                  id: 'L35',
                  title: '样本外盲测（OOS）与参数高原',
                  summary: '用 2022–至今考卷 + 25 格热力图识破过拟合孤峰，接通四角色 AI 投委会闭环。',
                },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => onJumpToLesson(item.id)}
                  className="text-left rounded-2xl p-4 transition hover:opacity-95 cursor-pointer flex items-start justify-between gap-3"
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)' }}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded-md" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
                        {item.id}
                      </span>
                      <span className="text-sm font-bold" style={{ color: 'var(--ink-navy)' }}>
                        {item.title}
                      </span>
                    </div>
                    <p className="text-xs m-0 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                      {item.summary}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--gold)' }} />
                </button>
              ))}
            </div>
          </div>

          <div className="editorial-card rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--bull)' }}>
              <Layers className="w-4 h-4" />
              「日常看早报 + 月末跑量化」个人执行 SOP
            </div>
            <ol className="text-xs sm:text-sm space-y-1.5 pl-5 m-0 leading-relaxed" style={{ color: 'var(--ink)' }}>
              <li>
                <strong>每日早晨（3 分钟）：</strong>看《股神成长日记》「早报」与「轮动」，积累 10Y 美债、DXY、VIX 与行业 RRG 预期差直觉。
              </li>
              <li>
                <strong>每日一键同步：</strong>运行 <code className="font-mono-num px-1.5 py-0.5 rounded bg-slate-500/15">python engine/publish_daily.py --push</code>，自动抓取最新美股 ETF 复权行情重算量化信号并发布到手机 PWA。
              </li>
              <li>
                <strong>每月最后一个交易日（10 分钟）：</strong>打开「今日信号 × 早报」，核对动量排名、反波动率权重与是否处于熔断模式，复制四角色 AI 辩论指令复核，再把最终判断写入「个人模拟盘调仓日记」。
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}
