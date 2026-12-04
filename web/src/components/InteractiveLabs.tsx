import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RotateCcw, Sliders, Sparkles, Zap } from 'lucide-react'
import { Chart4Concept } from '../types'

/* ============================================================
   LAB 01: VIX Divergence & Tail-Hedge Simulator (L01)
   ============================================================ */
export const VixLab: React.FC = () => {
  const [vix, setVix] = useState(23.95)
  const [spxUp, setSpxUp] = useState(true)

  const regime =
    vix < 15
      ? { label: '极度安逸区 (<15)', color: 'var(--bull)', hedge: 20, msg: '市场自满，期权保险便宜，可低成本埋伏尾部保护。' }
      : vix < 20
        ? { label: '常态均衡区 (15–20)', color: 'var(--info)', hedge: 42, msg: '股涨 VIX 跌呈健康负相关，趋势资金主导盘面。' }
        : vix < 30
          ? { label: '高波动警戒区 (20–30)', color: 'var(--warn)', hedge: 78, msg: '机构持续抢购看跌期权对冲大事件；若此时股指反涨，即典型「高位钝化背离」。' }
          : { label: '极度恐慌区 (>30)', color: 'var(--bear)', hedge: 96, msg: '流动性踩踏与暴力去杠杆，往往孕育极高赔率的左侧情绪拐点。' }

  const isDivergence = spxUp && vix >= 20

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L01
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            拖动 VIX 滑块：实时识别「股涨 VIX 滞跌/反升」背离信号
          </h4>
        </div>
        <button
          onClick={() => {
            setVix(23.95)
            setSpxUp(true)
          }}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
        >
          <RotateCcw className="w-3 h-3" /> 还原 11/30 实盘
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-6 space-y-3">
          <div className="rounded-xl p-3.5" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold">设定 VIX 隐含波动率</span>
              <span className="font-mono-num text-lg font-bold" style={{ color: regime.color }}>
                {vix.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={11}
              max={38}
              step={0.1}
              value={vix}
              onChange={(e) => setVix(parseFloat(e.target.value))}
              className="apex-slider"
            />
            <div className="flex justify-between font-mono-num text-[10px] mt-1" style={{ color: 'var(--ink-muted)' }}>
              <span>11 安逸</span>
              <span>20 警戒线</span>
              <span>30 恐慌</span>
              <span>38</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSpxUp(true)}
              className="flex-1 rounded-xl py-2 text-xs font-bold transition cursor-pointer"
              style={{
                background: spxUp ? 'var(--bull)' : 'var(--bg-subtle)',
                color: spxUp ? '#FFFFFF' : 'var(--ink-muted)',
              }}
            >
              当日大盘：上涨 (+0.65%)
            </button>
            <button
              onClick={() => setSpxUp(false)}
              className="flex-1 rounded-xl py-2 text-xs font-bold transition cursor-pointer"
              style={{
                background: !spxUp ? 'var(--bear)' : 'var(--bg-subtle)',
                color: !spxUp ? '#FFFFFF' : 'var(--ink-muted)',
              }}
            >
              当日大盘：下跌 (-1.20%)
            </button>
          </div>

          <div
            className="rounded-xl p-3 text-xs leading-relaxed"
            style={{
              background: isDivergence ? 'var(--bear-soft)' : 'var(--info-soft)',
              border: `1px solid ${isDivergence ? 'rgba(244,63,94,0.35)' : 'var(--surface-border)'}`,
            }}
          >
            <div className="font-bold mb-1 flex items-center gap-1.5" style={{ color: isDivergence ? 'var(--bear)' : regime.color }}>
              {isDivergence && <AlertTriangle className="w-3.5 h-3.5" />}
              {isDivergence ? '⚠️ 触发背离警报：股涨但 VIX 拒绝回落！' : regime.label}
            </div>
            <div>{regime.msg}</div>
          </div>
        </div>

        {/* Visual Dual Wave SVG */}
        <div className="md:col-span-6">
          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-subtle)' }}>
            <svg viewBox="0 0 360 175" className="w-full h-auto">
              <line x1="20" y1="88" x2="340" y2="88" stroke="var(--surface-border-strong)" strokeDasharray="4,4" />
              <text x="24" y="18" fontSize="10" fill="var(--bull)" fontWeight="700">
                ● 标普 500 走势 ({spxUp ? '走高 ↑' : '回落 ↓'})
              </text>
              <text x="190" y="18" fontSize="10" fill={regime.color} fontWeight="700">
                ● VIX 波动率 ({vix.toFixed(1)})
              </text>

              {/* SPX Path */}
              <motion.path
                animate={{
                  d: spxUp
                    ? 'M 24 128 Q 110 112, 185 88 T 336 44'
                    : 'M 24 54 Q 110 76, 185 98 T 336 140',
                }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                fill="none"
                stroke="var(--bull)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />

              {/* VIX Path */}
              <motion.path
                animate={{
                  d: `M 24 ${145 - Math.min(95, (vix - 10) * 3.1)} Q 110 ${140 - Math.min(95, (vix - 10) * 3.2)}, 185 ${136 - Math.min(98, (vix - 10) * 3.4)} T 336 ${142 - Math.min(108, (vix - 10) * 3.7)}`,
                }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                fill="none"
                stroke={regime.color}
                strokeWidth="3.2"
                strokeDasharray={isDivergence ? '6,4' : 'none'}
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-2">
              <div className="flex justify-between text-[11px] mb-1">
                <span style={{ color: 'var(--ink-muted)' }}>华尔街 Put 期权尾部对冲拥挤度</span>
                <span className="font-mono-num font-bold" style={{ color: regime.color }}>
                  {regime.hedge}%
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden bg-slate-400/20">
                <motion.div
                  animate={{ width: `${regime.hedge}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  className="h-full rounded-full"
                  style={{ background: regime.color }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 02: 10Y Treasury Yield & Equity Duration DCF Simulator (L02)
   ============================================================ */
export const DurationLab: React.FC = () => {
  const [yieldPct, setYieldPct] = useState(4.93)
  const baseYield = 4.0
  const delta = yieldPct - baseYield

  // Stylized equity duration impact vs 4.0% baseline
  const assets = [
    {
      name: '无盈利远期故事股',
      sub: '超长久期 (~18 年)',
      chg: Math.max(-42, Math.min(28, -delta * 18)),
      note: '利润全在 5–10 年后，贴现率微升即惨遭戴维斯双杀',
    },
    {
      name: '高 FCF 科技现金牛 (META/GOOGL)',
      sub: '中久期 (~9 年)',
      chg: Math.max(-24, Math.min(18, -delta * 7.2 + 3.5)),
      note: '当期丰厚自由现金流对冲折现压力，回撤可控',
    },
    {
      name: '顺周期能源 / 短债防御 (XLE/XLB)',
      sub: '短久期 (~4.5 年)',
      chg: Math.max(-12, Math.min(16, -delta * 2.4 + 4.2)),
      note: '近端现金流 + 抗通胀属性，高利率下相对占优',
    },
  ]

  const overRedline = yieldPct >= 5.0

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L02
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            拖动 10 年期美债收益率：直观体验「久期估值杀」传导
          </h4>
        </div>
        <button
          onClick={() => setYieldPct(4.93)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
        >
          <RotateCcw className="w-3 h-3" /> 还原 4.93% 实盘
        </button>
      </div>

      <div className="rounded-xl p-3.5" style={{ background: 'var(--bg-subtle)' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
            10 年期美债收益率（US10Y 无风险贴现锚）
          </span>
          <span
            className="font-mono-num text-xl font-bold"
            style={{ color: overRedline ? 'var(--bear)' : yieldPct > 4.6 ? 'var(--warn)' : 'var(--bull)' }}
          >
            {yieldPct.toFixed(2)}%
          </span>
        </div>
        <input
          type="range"
          min={3.4}
          max={5.6}
          step={0.05}
          value={yieldPct}
          onChange={(e) => setYieldPct(parseFloat(e.target.value))}
          className="apex-slider"
        />
        <div className="flex justify-between font-mono-num text-[10px] mt-1" style={{ color: 'var(--ink-muted)' }}>
          <span>3.4% 宽松扩张</span>
          <span>4.2% 温和中性</span>
          <span style={{ color: 'var(--bear)', fontWeight: 700 }}>5.0% 杀伤红线</span>
          <span>5.6% 极压</span>
        </div>
      </div>

      <div className="space-y-3">
        {assets.map((a) => {
          const valScore = Math.max(12, Math.min(100, 72 + a.chg * 1.4))
          const isNeg = a.chg < 0
          return (
            <div key={a.name} className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <div>
                  <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--ink-navy)' }}>
                    {a.name}
                  </span>
                  <span className="ml-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {a.sub}
                  </span>
                </div>
                <span
                  className="font-mono-num text-xs sm:text-sm font-bold"
                  style={{ color: isNeg ? 'var(--bear)' : 'var(--bull)' }}
                >
                  DCF 现值 {a.chg >= 0 ? '+' : ''}
                  {a.chg.toFixed(1)}%
                </span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden bg-slate-400/20 mb-1.5">
                <motion.div
                  animate={{ width: `${valScore}%` }}
                  transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                  className="h-full rounded-full"
                  style={{
                    background: isNeg
                      ? 'linear-gradient(90deg, var(--bear), #FB7185)'
                      : 'linear-gradient(90deg, var(--bull), #34D399)',
                  }}
                />
              </div>
              <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                {a.note}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================
   LAB 03: DXY Seesaw Physics Simulator + Safe-Haven Exception (L03)
   ============================================================ */
export const DxySeesawLab: React.FC = () => {
  const [dxy, setDxy] = useState(104.53)
  const [crisisMode, setCrisisMode] = useState(false)

  // Normalized tilt from -12 deg (weak USD, gold/KWEB up) to +14 deg (strong USD, non-US down)
  const rawTilt = ((dxy - 100.5) / 6.5) * 14
  const tilt = crisisMode ? 0 : Math.max(-14, Math.min(14, rawTilt))

  const goldDelta = crisisMode ? +4.2 : -((dxy - 100.5) * 1.45)
  const kwebDelta = crisisMode ? -3.8 : -((dxy - 100.5) * 1.9)
  const btcDelta = crisisMode ? -6.5 : -((dxy - 100.5) * 4.5)

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L03（今日课程专属沙盘）
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            美元指数（DXY）流动性物理跷跷板模拟器
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCrisisMode((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer"
            style={{
              background: crisisMode ? 'var(--warn)' : 'var(--gold-soft)',
              color: crisisMode ? '#FFFFFF' : 'var(--gold)',
            }}
          >
            <Zap className="w-3.5 h-3.5" />
            {crisisMode ? '已开启：双避险例外' : '模拟「双避险例外」'}
          </button>
          <button
            onClick={() => {
              setDxy(104.53)
              setCrisisMode(false)
            }}
            className="rounded-lg p-1.5 cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
            title="还原 11/30 实盘 DXY 104.53"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Physics SVG Seesaw */}
        <div className="lg:col-span-7 rounded-2xl p-4" style={{ background: 'var(--bg-subtle)' }}>
          <svg viewBox="0 0 420 205" className="w-full h-auto">
            {/* Ground line */}
            <line x1="40" y1="184" x2="380" y2="184" stroke="var(--surface-border-strong)" strokeWidth="2" />
            {/* Fulcrum Triangle */}
            <polygon points="210,126 186,184 234,184" fill="var(--gold)" opacity="0.88" />
            <circle cx="210" cy="126" r="7" fill="var(--ink-navy)" stroke="var(--gold)" strokeWidth="2.5" />

            {/* Rotating Seesaw Beam */}
            <motion.g
              animate={{ rotate: -tilt }}
              transition={{ type: 'spring', stiffness: 95, damping: 14 }}
              style={{ originX: '210px', originY: '126px' }}
            >
              <rect x="52" y="120" width="316" height="12" rx="6" fill="var(--ink-navy)" />

              {/* Left Weight: DXY */}
              <g transform="translate(88, 60)">
                <rect
                  x="-46"
                  y="0"
                  width="92"
                  height="58"
                  rx="12"
                  fill={dxy >= 103 ? 'var(--warn)' : 'var(--info)'}
                />
                <text x="0" y="22" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                  美元 DXY
                </text>
                <text x="0" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="monospace">
                  {dxy.toFixed(2)}
                </text>
              </g>

              {/* Right Weight: Gold / KWEB / BTC */}
              <g transform="translate(332, 56)">
                <rect
                  x="-54"
                  y="0"
                  width="108"
                  height="62"
                  rx="12"
                  fill={crisisMode ? 'var(--gold)' : goldDelta >= 0 ? 'var(--bull)' : 'var(--bear)'}
                />
                <text x="0" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
                  {crisisMode ? '黄金独立飙升!' : '黄金 / 中概 / BTC'}
                </text>
                <text x="0" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800" fontFamily="monospace">
                  {goldDelta >= 0 ? `+${goldDelta.toFixed(1)}%` : `${goldDelta.toFixed(1)}%`}
                </text>
                <text x="0" y="54" textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="9.5">
                  {crisisMode ? '避险打破负相关' : dxy >= 103 ? '强美元抽水承压' : '流动性宽松顺风'}
                </text>
              </g>
            </motion.g>
          </svg>
        </div>

        {/* Controls & Live Asset Readouts */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-xl p-3.5" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-semibold">拖动美元指数（DXY）</span>
              <span className="font-mono-num text-base font-bold" style={{ color: 'var(--gold)' }}>
                {dxy.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={96}
              max={108}
              step={0.1}
              value={dxy}
              onChange={(e) => {
                setCrisisMode(false)
                setDxy(parseFloat(e.target.value))
              }}
              className="apex-slider"
            />
            <div className="flex justify-between font-mono-num text-[10px] mt-1" style={{ color: 'var(--ink-muted)' }}>
              <span>96 弱美元</span>
              <span>100.5 中轴</span>
              <span>104.53 今日</span>
              <span>108</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { name: '黄金 GLD', val: goldDelta },
              { name: '中概 KWEB', val: kwebDelta },
              { name: '比特币 BTC', val: btcDelta },
            ].map((item) => (
              <div key={item.name} className="rounded-xl p-2.5" style={{ background: 'var(--bg-subtle)' }}>
                <div className="text-[10px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  {item.name}
                </div>
                <div
                  className="font-mono-num text-sm font-bold mt-1"
                  style={{ color: item.val >= 0 ? 'var(--bull)' : 'var(--bear)' }}
                >
                  {item.val >= 0 ? '+' : ''}
                  {item.val.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl p-3 text-xs leading-relaxed"
            style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}
          >
            <strong style={{ color: 'var(--gold)' }}>
              {crisisMode ? '⚡ 例外情景触发：' : '💡 实时结论：'}
            </strong>
            {crisisMode
              ? '当地缘或主权信用危机爆发时，资金同时抢购美元与黄金，跷跷板失效，出现「美元与黄金齐涨」的极端避险信号。'
              : dxy >= 103.5
                ? '如 11/30 实盘（DXY 104.53），全球离岸美元收紧，零息黄金与高弹性加密/中概同步失血，资金收缩回美国本土硬核资产。'
                : '美元回落释放全球流动性，黄金、中概互联（KWEB）与加密资产同步享有估值顺风。'}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 04: Options Vertical Spread & Protective Put Payoff Lab (Reusable M5)
   ============================================================ */
export const OptionPayoffLab: React.FC = () => {
  const [strategy, setStrategy] = useState<'bull_call' | 'protective_put' | 'bear_put'>('bull_call')
  const [spot, setSpot] = useState(105)

  const calcPnl = (s: number) => {
    if (strategy === 'bull_call') {
      // Buy 100 Call, Sell 115 Call, Net debit 5
      return Math.max(0, s - 100) - Math.max(0, s - 115) - 5
    }
    if (strategy === 'protective_put') {
      // Long stock @ 100 + Buy 95 Put @ 3
      return s - 100 + Math.max(0, 95 - s) - 3
    }
    // Bear Put Spread: Buy 100 Put, Sell 85 Put, Net debit 5
    return Math.max(0, 100 - s) - Math.max(0, 85 - s) - 5
  }

  const pnl = calcPnl(spot)
  const points = Array.from({ length: 41 }, (_, i) => {
    const px = 75 + i * 1.25
    const yVal = calcPnl(px)
    const x = 30 + ((px - 75) / 50) * 300
    const y = 95 - Math.max(-20, Math.min(25, yVal)) * 3.1
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')

  const curX = 30 + ((spot - 75) / 50) * 300
  const curY = 95 - Math.max(-20, Math.min(25, pnl)) * 3.1

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Reusable Options Payoff Lab
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            机构期权结构盈亏曲线模拟器（有限风险 vs 不对称赔率）
          </h4>
        </div>
        <div className="inline-flex rounded-xl p-1 text-xs" style={{ background: 'var(--bg-subtle)' }}>
          {(
            [
              ['bull_call', '牛市看涨价差'],
              ['protective_put', '保护性看跌'],
              ['bear_put', '熊市看跌价差'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setStrategy(k)}
              className="rounded-lg px-2.5 py-1 font-semibold cursor-pointer"
              style={{
                background: strategy === k ? 'var(--gold)' : 'transparent',
                color: strategy === k ? '#FFFFFF' : 'var(--ink-muted)',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-7 rounded-2xl p-3" style={{ background: 'var(--bg-subtle)' }}>
          <svg viewBox="0 0 360 175" className="w-full h-auto">
            <line x1="30" y1="95" x2="330" y2="95" stroke="var(--ink-muted)" strokeDasharray="4,4" opacity="0.6" />
            <text x="34" y="88" fontSize="9.5" fill="var(--ink-muted)">盈亏平衡线 $0</text>
            <polyline fill="none" stroke="var(--gold)" strokeWidth="3" points={points} />
            <circle cx={curX} cy={curY} r="6.5" fill={pnl >= 0 ? 'var(--bull)' : 'var(--bear)'} stroke="#FFF" strokeWidth="2" />
          </svg>
        </div>
        <div className="md:col-span-5 space-y-3">
          <div className="rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs mb-2">
              <span>到期标的价格（现价基准 $100）</span>
              <span className="font-mono-num font-bold">${spot.toFixed(0)}</span>
            </div>
            <input
              type="range"
              min={75}
              max={125}
              step={1}
              value={spot}
              onChange={(e) => setSpot(parseFloat(e.target.value))}
              className="apex-slider"
            />
          </div>
          <div className="rounded-xl p-3 flex items-center justify-between" style={{ background: pnl >= 0 ? 'var(--bull-soft)' : 'var(--bear-soft)' }}>
            <span className="text-xs font-semibold">组合到期净盈亏</span>
            <span className="font-mono-num text-lg font-bold" style={{ color: pnl >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
              {pnl >= 0 ? `+$${pnl.toFixed(1)}` : `-$${Math.abs(pnl).toFixed(1)}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   GENERIC REUSABLE CONCEPT COMPARATOR (Driven directly by JSON chart4_concept)
   ============================================================ */
export const GenericConceptCompare: React.FC<{ concept: Chart4Concept }> = ({ concept }) => {
  const renderPanel = (
    panel: Chart4Concept['left_panel'],
    accent: string,
    bg: string
  ) => (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: bg, border: '1px solid var(--surface-border)' }}>
      <div>
        <h4 className="text-sm font-bold m-0" style={{ color: accent }}>
          {panel.heading}
        </h4>
        <p className="text-[11px] m-0 mt-0.5" style={{ color: 'var(--ink-muted)' }}>
          {panel.caption}
        </p>
      </div>
      <div className="space-y-2.5">
        {panel.bars.map((b, idx) => {
          const col =
            b.tone === 'up'
              ? 'var(--bull)'
              : b.tone === 'down'
                ? 'var(--bear)'
                : b.tone === 'warn'
                  ? 'var(--warn)'
                  : 'var(--info)'
          return (
            <div key={b.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">{b.label}</span>
                <span className="font-mono-num font-bold" style={{ color: col }}>
                  {b.value}
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden bg-slate-400/20">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(10, b.score))}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20, delay: idx * 0.06 }}
                  className="h-full rounded-full"
                  style={{ background: col }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
          {concept.subtitle}
        </div>
        <h4 className="text-sm sm:text-base font-bold m-0 mt-0.5" style={{ color: 'var(--ink-navy)' }}>
          {concept.title}
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {renderPanel(concept.left_panel, 'var(--info)', 'var(--bg-subtle)')}
        {renderPanel(concept.right_panel, 'var(--bear)', 'var(--bg-subtle)')}
      </div>
      <div
        className="rounded-xl p-3 text-xs flex items-start gap-2"
        style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}
      >
        <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
        <div>
          <strong style={{ color: 'var(--gold)' }}>巨鳄实战准则：</strong>
          {concept.takeaway}
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 05: Quant Position Sizing & Dual-Momentum Sandbox (L31-L35)
   ============================================================ */
export const QuantMechanismLab: React.FC<{ lessonId: string }> = ({ lessonId }) => {
  const [qqqVol, setQqqVol] = useState(31.6)
  const [gldVol, setGldVol] = useState(16.0)
  const [targetVol, setTargetVol] = useState(15)
  const [qqqMom, setQqqMom] = useState(12.5)
  const [gldMom, setGldMom] = useState(8.2)
  const [corr, setCorr] = useState(0.25)

  const qqqEligible = qqqMom > 0
  const gldEligible = gldMom > 0

  let wQqq = 0
  let wGld = 0
  let wShy = 1
  let estVol = 0
  let scale = 1

  if (qqqEligible && gldEligible) {
    const invQ = 1 / Math.max(qqqVol, 1)
    const invG = 1 / Math.max(gldVol, 1)
    const rawQ = invQ / (invQ + invG)
    const rawG = invG / (invQ + invG)
    const vQ = qqqVol / 100
    const vG = gldVol / 100
    estVol = Math.sqrt(
      Math.max(0, rawQ * rawQ * vQ * vQ + rawG * rawG * vG * vG + 2 * corr * rawQ * rawG * vQ * vG)
    )
    scale = Math.min(1, (targetVol / 100) / Math.max(estVol, 0.01))
    wQqq = rawQ * scale
    wGld = rawG * scale
    wShy = Math.max(0, 1 - wQqq - wGld)
  } else if (qqqEligible || gldEligible) {
    const activeVol = (qqqEligible ? qqqVol : gldVol) / 100
    estVol = activeVol
    scale = Math.min(1, (targetVol / 100) / Math.max(activeVol, 0.01))
    if (qqqEligible) wQqq = scale
    else wGld = scale
    wShy = Math.max(0, 1 - scale)
  }

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Quant Lab · {lessonId}
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            双动量滤网 + 反波动率加权 + 目标波动率自动泊车（SHY）模拟器
          </h4>
        </div>
        <button
          onClick={() => {
            setQqqVol(31.6)
            setGldVol(16.0)
            setTargetVol(15)
            setQqqMom(12.5)
            setGldMom(8.2)
            setCorr(0.25)
          }}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
        >
          <RotateCcw className="w-3 h-3" /> 重置示例
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-6 space-y-2.5">
          <div className="rounded-xl p-3 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs">
              <span>QQQ 复合动量得分（绝对滤网 &gt; 0）</span>
              <span className="font-mono-num font-bold" style={{ color: qqqMom > 0 ? 'var(--bull)' : 'var(--bear)' }}>
                {qqqMom >= 0 ? `+${qqqMom.toFixed(1)}%` : `${qqqMom.toFixed(1)}%`}
              </span>
            </div>
            <input type="range" min={-20} max={25} step={0.5} value={qqqMom} onChange={(e) => setQqqMom(parseFloat(e.target.value))} className="apex-slider" />

            <div className="flex justify-between text-xs pt-1">
              <span>QQQ 60日年化波动率 (σ)</span>
              <span className="font-mono-num font-bold" style={{ color: 'var(--info)' }}>{qqqVol.toFixed(1)}%</span>
            </div>
            <input type="range" min={10} max={45} step={0.5} value={qqqVol} onChange={(e) => setQqqVol(parseFloat(e.target.value))} className="apex-slider" />
          </div>

          <div className="rounded-xl p-3 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs">
              <span>GLD 复合动量得分（绝对滤网 &gt; 0）</span>
              <span className="font-mono-num font-bold" style={{ color: gldMom > 0 ? 'var(--bull)' : 'var(--bear)' }}>
                {gldMom >= 0 ? `+${gldMom.toFixed(1)}%` : `${gldMom.toFixed(1)}%`}
              </span>
            </div>
            <input type="range" min={-20} max={25} step={0.5} value={gldMom} onChange={(e) => setGldMom(parseFloat(e.target.value))} className="apex-slider" />

            <div className="flex justify-between text-xs pt-1">
              <span>目标波动率封顶上限 / 相关性 (ρ={corr.toFixed(2)})</span>
              <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>{targetVol}%</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="range" min={8} max={25} step={1} value={targetVol} onChange={(e) => setTargetVol(parseInt(e.target.value, 10))} className="apex-slider" />
              <input type="range" min={-0.4} max={0.8} step={0.05} value={corr} onChange={(e) => setCorr(parseFloat(e.target.value))} className="apex-slider" />
            </div>
          </div>
        </div>

        <div className="md:col-span-6 space-y-3">
          <div className="rounded-2xl p-4 space-y-3" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs">
              <span style={{ color: 'var(--ink-muted)' }}>预估组合波动率 / 缩放系数 scale</span>
              <span className="font-mono-num font-bold" style={{ color: 'var(--ink-navy)' }}>
                {(estVol * 100).toFixed(1)}% / {scale.toFixed(2)}x
              </span>
            </div>

            {[
              { label: 'QQQ（进攻矛）', w: wQqq, color: '#1A73E8' },
              { label: 'GLD（黄金盾）', w: wGld, color: '#E0B45A' },
              { label: 'SHY（短债现金余粮）', w: wShy, color: '#64748B' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold">{row.label}</span>
                  <span className="font-mono-num font-bold">{(row.w * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden bg-slate-400/20">
                  <motion.div
                    animate={{ width: `${Math.max(2, row.w * 100)}%` }}
                    transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                    className="h-full rounded-full"
                    style={{ background: row.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl p-3 text-xs leading-relaxed" style={{ background: 'var(--gold-soft)', border: '1px solid var(--gold-border)' }}>
            <strong style={{ color: 'var(--gold)' }}>数学直觉：</strong>
            {!qqqEligible && !gldEligible
              ? '两者动量均跌破 0%，绝对动量滤网直接一票否决，100% 泊入 SHY 短债避险！'
              : wShy > 0.02
                ? `由于未缩放组合波动 (${(estVol * 100).toFixed(1)}%) 超过 ${targetVol}% 上限，系统自动缩放 ${scale.toFixed(2)} 倍并将 ${(wShy * 100).toFixed(1)}% 资金转入 SHY。`
                : '当前组合波动处于目标上限之内，按 1/σ 反波动率均衡满仓进攻。'}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 04B: Fed Expectation Gap Simulator (L04)
   ============================================================ */
export const FedExpectationLab: React.FC = () => {
  const [surprise, setSurprise] = useState(6.0)
  const [pricedIn, setPricedIn] = useState(99)

  // Determine macro reaction regime
  const unpricedHawkish = surprise > 2 && pricedIn < 75
  const fullyPricedGrowth = surprise > 2 && pricedIn >= 75
  const goldilocks = surprise >= -3 && surprise <= 2
  const recessionFear = surprise < -3

  const regime = fullyPricedGrowth
    ? {
        title: '剧本 B：好消息 = 强增长牛市（12/01 实盘！）',
        color: 'var(--bull)',
        desc: '由于加息预期已被充分定价（Price-in ≥ 75%），超预期数据不再制造额外加息恐慌，反而打消衰退担忧！10Y 美债冲高但 VIX 暴跌，工业/能源/AI 硬件大涨，长久期软件承压。',
        yieldMove: +12,
        hardwareMove: +2.3,
        softwareMove: -2.1,
        goldMove: -0.2,
      }
    : unpricedHawkish
      ? {
          title: '剧本 A：好消息变坏消息（二次通胀杀估值）',
          color: 'var(--bear)',
          desc: '市场原本没准备好加息，数据爆表直接逼出联储鹰派重定价！10Y 美债飙升冲击估值分母，长久期软件与高估值科技股、黄金同步承压。',
          yieldMove: +18,
          hardwareMove: -1.5,
          softwareMove: -3.2,
          goldMove: -1.8,
        }
      : recessionFear
        ? {
            title: '剧本 C：坏消息 = 衰退恐慌（避险模式）',
            color: 'var(--warn)',
            desc: '就业/PMI 跌穿预期，市场开始担心企业盈利崩塌而非降息红利，资金涌入美债与黄金避险，顺周期股票急跌。',
            yieldMove: -16,
            hardwareMove: -2.4,
            softwareMove: -1.2,
            goldMove: +2.1,
          }
        : {
            title: '剧本 D：金发姑娘温和降温（股债双牛）',
            color: 'var(--info)',
            desc: '经济不冷不热恰好贴近预期，通胀压力缓解、美债收益率温和回落，对科技成长与黄金最为友好。',
            yieldMove: -8,
            hardwareMove: +1.6,
            softwareMove: +1.8,
            goldMove: +1.2,
          }

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L04（今日课程专属沙盘）
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            美联储「预期差交易法」沙盘：同一份强数据为何有时拉盘、有时砸盘？
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => {
              setSurprise(6.0)
              setPricedIn(99)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
          >
            12/01 实盘 (99%定价+ISM 55.4)
          </button>
          <button
            onClick={() => {
              setSurprise(7.5)
              setPricedIn(45)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
          >
            未定价+非农爆表
          </button>
          <button
            onClick={() => {
              setSurprise(-0.5)
              setPricedIn(70)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
          >
            温和金发姑娘
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-6 space-y-3">
          <div className="rounded-xl p-3.5 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs">
              <span className="font-semibold">数据实际值 vs 市场一致预期（预期差）</span>
              <span className="font-mono-num font-bold" style={{ color: surprise > 0 ? 'var(--bull)' : surprise < -2 ? 'var(--bear)' : 'var(--info)' }}>
                {surprise >= 0 ? `+${surprise.toFixed(1)}` : surprise.toFixed(1)}（{surprise > 2 ? '强于预期' : surprise < -3 ? '显著爆冷' : '温和贴近'}）
              </span>
            </div>
            <input
              type="range"
              min={-8}
              max={10}
              step={0.5}
              value={surprise}
              onChange={(e) => setSurprise(parseFloat(e.target.value))}
              className="apex-slider"
            />
            <div className="flex justify-between font-mono-num text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              <span>-8 严重衰退</span>
              <span>0 符合预期</span>
              <span>+10 极度火热</span>
            </div>
          </div>

          <div className="rounded-xl p-3.5 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex justify-between text-xs">
              <span className="font-semibold">CME 期货对加息的提前定价度（Price-in）</span>
              <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>
                {pricedIn}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={1}
              value={pricedIn}
              onChange={(e) => setPricedIn(parseInt(e.target.value, 10))}
              className="apex-slider"
            />
            <div className="flex justify-between font-mono-num text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              <span>20% 毫无防备</span>
              <span>65% 分歧区</span>
              <span>99% 利空出尽</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 space-y-3">
          <div className="rounded-xl p-3.5 text-xs leading-relaxed" style={{ background: 'var(--bg-subtle)', border: `1.5px solid ${regime.color}` }}>
            <div className="font-bold text-sm mb-1" style={{ color: regime.color }}>
              {regime.title}
            </div>
            <div>{regime.desc}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { name: '10Y 美债波动', val: `${regime.yieldMove >= 0 ? '+' : ''}${regime.yieldMove} bps`, good: regime.yieldMove <= 0 },
              { name: 'AI 硬件 / 工业', val: `${regime.hardwareMove >= 0 ? '+' : ''}${regime.hardwareMove.toFixed(1)}%`, good: regime.hardwareMove >= 0 },
              { name: '长久期软件 (MSFT)', val: `${regime.softwareMove >= 0 ? '+' : ''}${regime.softwareMove.toFixed(1)}%`, good: regime.softwareMove >= 0 },
              { name: '黄金 (GLD)', val: `${regime.goldMove >= 0 ? '+' : ''}${regime.goldMove.toFixed(1)}%`, good: regime.goldMove >= 0 },
            ].map((item) => (
              <div key={item.name} className="rounded-xl p-2.5 flex items-center justify-between" style={{ background: 'var(--bg-subtle)' }}>
                <span style={{ color: 'var(--ink-muted)' }}>{item.name}</span>
                <span className="font-mono-num font-bold" style={{ color: item.good ? 'var(--bull)' : 'var(--bear)' }}>
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 05B: Upgraded Merrill Lynch Investment Clock (L05)
   ============================================================ */
export const MerrillClockLab: React.FC = () => {
  // Default to 2026-12-02 live market signal: mild growth cooling + high inflation pressure (quasi-stagflation)
  const [growth, setGrowth] = useState(-1.5)
  const [inflation, setInflation] = useState(6.5)

  const quadrant =
    growth >= 0 && inflation < 0
      ? {
          id: 'recovery',
          title: '复苏 / 软着陆（增长↑ × 通胀↓）',
          color: 'var(--bull)',
          alert: '金发姑娘窗口：盈利修复叠加贴现率回落，股债双牛最肥沃土壤。',
          weights: [
            { name: '成长与科技进攻 (QQQ/XLK)', pct: 50, color: '#1A73E8' },
            { name: '长久期美债 (TLT)', pct: 25, color: '#10B981' },
            { name: '黄金避险 (GLD)', pct: 10, color: '#E0B45A' },
            { name: '能源大宗 (XLE)', pct: 5, color: '#F97316' },
            { name: '短债现金 (SHY)', pct: 10, color: '#64748B' },
          ],
        }
      : growth >= 0 && inflation >= 0
        ? {
            id: 'overheat',
            title: '过热 / 再通胀（增长↑ × 通胀↑）',
            color: 'var(--info)',
            alert: '强经济压过强利率：工业、能源与 AI 硬件领涨，长债（TLT）遭抛售。',
            weights: [
              { name: '周期与硬核硬件 (XLI/AI芯片)', pct: 40, color: '#1A73E8' },
              { name: '能源大宗 (XLE/USO)', pct: 28, color: '#F97316' },
              { name: '黄金对冲 (GLD)', pct: 15, color: '#E0B45A' },
              { name: '短债现金 (SHY)', pct: 12, color: '#64748B' },
              { name: '长久期美债 (TLT)', pct: 5, color: '#EF4444' },
            ],
          }
        : growth < 0 && inflation >= 0
          ? {
              id: 'stagflation',
              title: '滞胀 / 准滞胀警报（增长↓ × 通胀↑）',
              color: 'var(--warn)',
              alert: '⚠️ 相关性突变预警：警惕「股债双杀」！黄金打破强美元压制飙升，防御医疗/能源抗跌。',
              weights: [
                { name: '黄金避险 (GLD)', pct: 32, color: '#E0B45A' },
                { name: '能源与抗滞胀防御 (XLE/XLV)', pct: 33, color: '#10B981' },
                { name: '短债现金防弹衣 (SHY)', pct: 25, color: '#64748B' },
                { name: '高估值科技 (QQQ)', pct: 5, color: '#EF4444' },
                { name: '长久期美债 (TLT)', pct: 5, color: '#EF4444' },
              ],
            }
          : {
              id: 'recession',
              title: '衰退 / 通缩避险（增长↓ × 通胀↓）',
              color: 'var(--bear)',
              alert: '盈利下修但降息空间打开：长久期美债（TLT）与黄金成为最佳避风港。',
              weights: [
                { name: '长久期美债 (TLT)', pct: 42, color: '#10B981' },
                { name: '黄金避险 (GLD)', pct: 25, color: '#E0B45A' },
                { name: '短债现金 (SHY)', pct: 20, color: '#64748B' },
                { name: '医疗必选防御 (XLV/XLP)', pct: 10, color: '#1A73E8' },
                { name: '周期与高Beta股', pct: 3, color: '#EF4444' },
              ],
            }

  // Map inflation [-10, +10] -> X [38, 282], growth [-10, +10] -> Y [202, 38]
  const dotX = 160 + (inflation / 10) * 116
  const dotY = 120 - (growth / 10) * 82

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L05（今日课程专属沙盘）
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            升级版美林时钟互动罗盘：拖动增长与通胀，推演股债金油最优配比
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => {
              setGrowth(-1.5)
              setInflation(6.5)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
          >
            12/02 实盘 (准滞胀·油金齐涨)
          </button>
          <button
            onClick={() => {
              setGrowth(6.0)
              setInflation(5.5)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
          >
            12/01 再通胀
          </button>
          <button
            onClick={() => {
              setGrowth(5.0)
              setInflation(-4.0)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
          >
            软着陆复苏
          </button>
          <button
            onClick={() => {
              setGrowth(-6.5)
              setInflation(-5.0)
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
          >
            衰退通缩
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Left: SVG 4-Quadrant Merrill Clock */}
        <div className="lg:col-span-6 rounded-2xl p-3.5" style={{ background: 'var(--bg-subtle)' }}>
          <svg viewBox="0 0 320 240" className="w-full h-auto">
            {/* Quadrant Tints */}
            <rect x="28" y="24" width="132" height="96" rx="10" fill={quadrant.id === 'recovery' ? 'rgba(16,185,129,0.16)' : 'rgba(148,163,184,0.06)'} />
            <rect x="160" y="24" width="132" height="96" rx="10" fill={quadrant.id === 'overheat' ? 'rgba(59,130,246,0.16)' : 'rgba(148,163,184,0.06)'} />
            <rect x="160" y="120" width="132" height="96" rx="10" fill={quadrant.id === 'stagflation' ? 'rgba(245,158,11,0.18)' : 'rgba(148,163,184,0.06)'} />
            <rect x="28" y="120" width="132" height="96" rx="10" fill={quadrant.id === 'recession' ? 'rgba(244,63,94,0.15)' : 'rgba(148,163,184,0.06)'} />

            {/* Axes */}
            <line x1="28" y1="120" x2="292" y2="120" stroke="var(--surface-border-strong)" strokeWidth="1.5" strokeDasharray="4,3" />
            <line x1="160" y1="24" x2="160" y2="216" stroke="var(--surface-border-strong)" strokeWidth="1.5" strokeDasharray="4,3" />

            {/* Labels */}
            <text x="94" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--bull)">Ⅰ 复苏软着陆</text>
            <text x="94" y="58" textAnchor="middle" fontSize="8.5" fill="var(--ink-muted)">股票 &gt; 债券</text>

            <text x="226" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--info)">Ⅱ 过热再通胀</text>
            <text x="226" y="58" textAnchor="middle" fontSize="8.5" fill="var(--ink-muted)">商品工业 &gt; 债券</text>

            <text x="226" y="194" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--warn)">Ⅲ 滞胀警戒</text>
            <text x="226" y="207" textAnchor="middle" fontSize="8.5" fill="var(--ink-muted)">黄金/现金/能源</text>

            <text x="94" y="194" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--bear)">Ⅳ 衰退通缩</text>
            <text x="94" y="207" textAnchor="middle" fontSize="8.5" fill="var(--ink-muted)">长债 TLT &gt; 股票</text>

            <text x="160" y="15" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--ink-muted)">经济增长 ↑</text>
            <text x="160" y="232" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--ink-muted)">经济增长 ↓</text>
            <text x="296" y="116" textAnchor="end" fontSize="9" fontWeight="700" fill="var(--ink-muted)">通胀 ↑</text>
            <text x="24" y="116" textAnchor="start" fontSize="9" fontWeight="700" fill="var(--ink-muted)">通胀 ↓</text>

            {/* Vector Line & Animated Macro Dot */}
            <motion.line
              x1="160"
              y1="120"
              animate={{ x2: dotX, y2: dotY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              stroke={quadrant.color}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <motion.circle
              animate={{ cx: dotX, cy: dotY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              r="14"
              fill={quadrant.color}
              opacity="0.22"
            />
            <motion.circle
              animate={{ cx: dotX, cy: dotY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              r="6.5"
              fill={quadrant.color}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Right: Sliders + Dynamic Asset Allocation Bars */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-xl p-3 space-y-2.5" style={{ background: 'var(--bg-subtle)' }}>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">经济增长动能（ISM / 就业 / GDP）</span>
                <span className="font-mono-num font-bold" style={{ color: growth >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
                  {growth >= 0 ? `+${growth.toFixed(1)}` : growth.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={10}
                step={0.5}
                value={growth}
                onChange={(e) => setGrowth(parseFloat(e.target.value))}
                className="apex-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">通胀黏性压力（油价 / PCE / 关税）</span>
                <span className="font-mono-num font-bold" style={{ color: inflation >= 0 ? 'var(--warn)' : 'var(--info)' }}>
                  {inflation >= 0 ? `+${inflation.toFixed(1)}` : inflation.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={10}
                step={0.5}
                value={inflation}
                onChange={(e) => setInflation(parseFloat(e.target.value))}
                className="apex-slider"
              />
            </div>
          </div>

          <div
            className="rounded-xl p-3 text-xs leading-relaxed"
            style={{ background: 'var(--bg-subtle)', border: `1.5px solid ${quadrant.color}` }}
          >
            <div className="font-bold mb-0.5" style={{ color: quadrant.color }}>
              {quadrant.title}
            </div>
            <div>{quadrant.alert}</div>
          </div>

          <div className="rounded-xl p-3 space-y-2" style={{ background: 'var(--bg-subtle)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--ink-navy)' }}>
              买方大类资产参考配比（股 · 债 · 金 · 油 · 现金）
            </div>
            {quadrant.weights.map((w) => (
              <div key={w.name}>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span className="font-medium">{w.name}</span>
                  <span className="font-mono-num font-bold">{w.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden bg-slate-400/20">
                  <motion.div
                    animate={{ width: `${w.pct}%` }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                    className="h-full rounded-full"
                    style={{ background: w.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 06: RRG Four-Quadrant Rotation Radar (L06)
   ============================================================ */
export const RrgRotationLab: React.FC = () => {
  const [rsRatio, setRsRatio] = useState(100.8)
  const [rsMomentum, setRsMomentum] = useState(103.1)
  const [prevRatio, setPrevRatio] = useState(99.4)
  const [prevMomentum, setPrevMomentum] = useState(102.2)
  const [presetName, setPresetName] = useState('医疗防御 (XLV/XLU) · 刚跃入领先')

  const isRight = rsRatio >= 100
  const isTop = rsMomentum >= 100

  const quadrant = isRight && isTop
    ? {
        name: '领先象限（Leading）',
        color: 'var(--bull)',
        bg: 'var(--bull-soft)',
        action: '顺势持有 / 沿趋势加仓',
        msg: 'RS-Ratio ≥ 100 且 RS-Momentum ≥ 100：中期跑赢大盘且短期动量仍在加速！当前属于主升浪核心主线（如今日电网 PWR、黄金与新晋医疗 XLV）。',
      }
    : isRight && !isTop
      ? {
          name: '走弱象限（Weakening）',
          color: 'var(--warn)',
          bg: 'var(--warn-soft)',
          action: '禁止追高 / 收紧移动止盈',
          msg: '虽然中期仍跑赢大盘（>100），但纵轴加速度已率先跌破 100！买方老手此时开始分批锁利，防备顺时针滑向落后区（如今日芯片 NVDA/MU 与软件 CRM）。',
        }
      : !isRight && !isTop
        ? {
            name: '落后象限（Lagging）',
            color: 'var(--bear)',
            bg: 'var(--bear-soft)',
            action: '空仓规避 / 或作对冲空头端',
            msg: '中期趋势与短期动量双双弱于大盘（双 <100）：切忌主观猜测“跌多了就抄底”，耐心等纵轴 RS-Momentum 先拐头突破 100（如今日 BTC/MSTR）。',
          }
        : {
            name: '改善象限（Improving）',
            color: 'var(--info)',
            bg: 'var(--info-soft)',
            action: '买方最爱：左侧试探埋伏拐点',
            msg: '虽然累计走势还在 100 左侧，但动量加速度已率先翻越 100 向上！这是资金悄悄回流建仓的早期脚印，即将顺时针冲入领先象限。',
          }

  const clampX = (v: number) => 24 + ((Math.min(110, Math.max(90, v)) - 90) / 20) * 272
  const clampY = (v: number) => 216 - ((Math.min(110, Math.max(90, v)) - 90) / 20) * 192

  const curX = clampX(rsRatio)
  const curY = clampY(rsMomentum)
  const pX = clampX(prevRatio)
  const pY = clampY(prevMomentum)

  const presets = [
    {
      label: '医疗 XLV (跃入领先)',
      cur: [100.8, 103.1],
      prev: [99.4, 102.2],
      name: '医疗防御 (XLV/XLU) · 刚跃入领先',
    },
    {
      label: '电网 PWR (主升领涨)',
      cur: [106.1, 106.8],
      prev: [105.6, 107.2],
      name: 'AI 电力电网 (PWR/BE) · 主升领涨',
    },
    {
      label: '芯片 NVDA (高位走弱)',
      cur: [105.1, 99.4],
      prev: [106.2, 101.8],
      name: 'AI 芯片存储 (NVDA/MU) · 高位走弱',
    },
    {
      label: '加密 MSTR (深陷落后)',
      cur: [92.6, 95.8],
      prev: [95.4, 99.2],
      name: '加密概念 (MSTR/COIN) · 破位落后',
    },
  ]

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L06（今日课程专属沙盘）
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            RRG 相对旋转图四象限：拖动「相对强弱 × 加速度」捕捉顺时针轮动拐点
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setRsRatio(p.cur[0])
                setRsMomentum(p.cur[1])
                setPrevRatio(p.prev[0])
                setPrevMomentum(p.prev[1])
                setPresetName(p.name)
              }}
              className="rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer transition"
              style={{
                background: presetName === p.name ? 'var(--gold-soft)' : 'var(--bg-subtle)',
                color: presetName === p.name ? 'var(--gold)' : 'var(--ink-muted)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Left: Interactive SVG RRG Radar */}
        <div className="lg:col-span-6 rounded-2xl p-3" style={{ background: 'var(--bg-subtle)' }}>
          <svg viewBox="0 0 320 240" className="w-full h-auto">
            {/* Quadrant Tints */}
            <rect x="24" y="24" width="136" height="96" fill="rgba(26,115,232,0.08)" rx="6" />
            <rect x="160" y="24" width="136" height="96" fill="rgba(16,185,129,0.09)" rx="6" />
            <rect x="24" y="120" width="136" height="96" fill="rgba(244,63,94,0.08)" rx="6" />
            <rect x="160" y="120" width="136" height="96" fill="rgba(245,158,11,0.08)" rx="6" />

            {/* Crosshairs at (100, 100) */}
            <line x1="160" y1="24" x2="160" y2="216" stroke="var(--surface-border-strong)" strokeWidth="1.2" strokeDasharray="4,4" />
            <line x1="24" y1="120" x2="296" y2="120" stroke="var(--surface-border-strong)" strokeWidth="1.2" strokeDasharray="4,4" />

            {/* Clockwise Hint Ring */}
            <circle cx="160" cy="120" r="56" fill="none" stroke="var(--surface-border-strong)" strokeWidth="1" strokeDasharray="2,4" opacity="0.6" />
            <text x="160" y="59" textAnchor="middle" fontSize="9" fill="var(--ink-muted)" opacity="0.8">
              顺时针轮动 ↻
            </text>

            {/* Quadrant Labels */}
            <text x="32" y="38" fontSize="10" fontWeight="700" fill="var(--info)">改善 Improving</text>
            <text x="288" y="38" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--bull)">领先 Leading</text>
            <text x="32" y="208" fontSize="10" fontWeight="700" fill="var(--bear)">落后 Lagging</text>
            <text x="288" y="208" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--warn)">走弱 Weakening</text>

            {/* Axis captions */}
            <text x="160" y="233" textAnchor="middle" fontSize="9" fill="var(--ink-muted)">
              横轴 RS-Ratio（中期强弱 · 中心 100）
            </text>

            {/* Tail Line (prev -> current) */}
            <motion.line
              animate={{ x1: pX, y1: pY, x2: curX, y2: curY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              stroke={quadrant.color}
              strokeWidth="2.5"
              strokeDasharray="4,3"
              strokeLinecap="round"
            />
            <motion.circle
              animate={{ cx: pX, cy: pY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              r="3.8"
              fill="var(--bg-elevated)"
              stroke={quadrant.color}
              strokeWidth="1.8"
            />
            <motion.circle
              animate={{ cx: curX, cy: curY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              r="14"
              fill={quadrant.color}
              opacity="0.2"
            />
            <motion.circle
              animate={{ cx: curX, cy: curY }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              r="6.5"
              fill={quadrant.color}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Right: Controls + Quadrant Action Card */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-xl p-3 space-y-2.5" style={{ background: 'var(--bg-subtle)' }}>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">横轴 RS-Ratio（中期相对强弱）</span>
                <span className="font-mono-num font-bold" style={{ color: isRight ? 'var(--bull)' : 'var(--bear)' }}>
                  {rsRatio.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={90}
                max={110}
                step={0.1}
                value={rsRatio}
                onChange={(e) => {
                  setPresetName('自定义轨迹')
                  setRsRatio(parseFloat(e.target.value))
                }}
                className="apex-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">纵轴 RS-Momentum（短期动量加速度）</span>
                <span className="font-mono-num font-bold" style={{ color: isTop ? 'var(--bull)' : 'var(--bear)' }}>
                  {rsMomentum.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={90}
                max={110}
                step={0.1}
                value={rsMomentum}
                onChange={(e) => {
                  setPresetName('自定义轨迹')
                  setRsMomentum(parseFloat(e.target.value))
                }}
                className="apex-slider"
              />
            </div>
          </div>

          <div
            className="rounded-xl p-3.5 space-y-1.5 text-xs leading-relaxed"
            style={{ background: quadrant.bg, border: `1.5px solid ${quadrant.color}` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-sm" style={{ color: quadrant.color }}>
                {quadrant.name}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                style={{ background: 'var(--bg-elevated)', color: quadrant.color }}
              >
                策略：{quadrant.action}
              </span>
            </div>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--ink-navy)' }}>
              当前映射：{presetName}
            </div>
            <p className="m-0 text-xs">{quadrant.msg}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   LAB 07: Market Breadth & Equal-Weight RSP Simulator (L07)
   ============================================================ */
export const MarketBreadthLab: React.FC = () => {
  const [megaChg, setMegaChg] = useState(-2.6)
  const [restChg, setRestChg] = useState(-0.4)
  const [above200Pct, setAbove200Pct] = useState(58)
  const [presetLabel, setPresetLabel] = useState('12/04 盘前（科技重挫但广度抗跌）')

  // Top-7 Mega-Cap occupies ~33% of cap-weighted SPY vs ~1.4% of equal-weight RSP
  const spyChg = megaChg * 0.33 + restChg * 0.67
  const rspChg = megaChg * 0.014 + restChg * 0.986
  const spread = rspChg - spyChg

  // 25 tiles representing S&P 500 participation (first 7 = Mega-Cap weight cluster, rest 18 = 493 breadth)
  const megaGreenCount = Math.round(Math.min(7, Math.max(0, 3.5 + megaChg * 1.1)))
  const restGreenCount = Math.round(Math.min(18, Math.max(0, 9 + restChg * 3.2)))

  const verdict =
    spyChg > 0.3 && rspChg < -0.2
      ? {
          title: '⚠️ 权重虚拉陷阱（窄广度顶背离）',
          color: 'var(--bear)',
          bg: 'var(--bear-soft)',
          msg: '少数科技巨头硬拉抬高了 SPY，但背后绝大多数普通股票已在下跌失血！这是经典的顶部掩护撤退信号，切忌盲目追高大盘。',
        }
      : spyChg < -0.5 && spread > 0.45
        ? {
            title: '🔄 权重承压 · 广度韧性轮动（如 12/04 盘前）',
            color: 'var(--warn)',
            bg: 'var(--warn-soft)',
            msg: '虽然权重巨头（如 OpenAI 利空下的纳指）拖累市值指数，但等权 RSP 与小盘 RTY 明显跑赢，说明资金在换仓而非无差别逃离美股。',
          }
        : spyChg > 0.3 && rspChg > 0.3 && above200Pct >= 60
          ? {
              title: '🚀 健康广度扩散（真牛市主升）',
              color: 'var(--bull)',
              bg: 'var(--bull-soft)',
              msg: '权重与等权携手上行、超 60% 个股站稳 200 日线：资金呈多点开花式流入，趋势延续性与容错率最高。',
            }
          : spyChg < -0.4 && rspChg < -0.4 && above200Pct < 45
            ? {
                title: '🛡️ 泥沙俱下共振（系统性风险）',
                color: 'var(--bear)',
                bg: 'var(--bear-soft)',
                msg: '巨头与其余 493 只个股同步下挫且广度跌破 45% 警戒线，宏观流动性冲击主导盘面，优先提高短债 SHY 现金比例。',
              }
            : {
                title: '⚖️ 结构均衡震荡（等待催化定方向）',
                color: 'var(--info)',
                bg: 'var(--info-soft)',
                msg: '权重与普通个股分化幅度温和，市场正在消化数据预期差，重点观察 RSP 与 SPY 剪刀差会向哪一侧突破。',
              }

  const presets = [
    {
      label: '12/04 盘前剪刀差',
      mega: -2.6,
      rest: -0.4,
      pct200: 58,
      name: '12/04 盘前（科技重挫但广度抗跌）',
    },
    {
      label: '12/02 广度轮动',
      mega: -0.9,
      rest: 0.5,
      pct200: 62,
      name: '12/02 实盘（SPY -0.03% vs RSP +0.47%）',
    },
    {
      label: '权重虚拉陷阱',
      mega: 2.8,
      rest: -0.9,
      pct200: 41,
      name: '假牛市警示（少数巨头掩护 493 只出货）',
    },
    {
      label: '全面牛市扩散',
      mega: 1.4,
      rest: 1.6,
      pct200: 74,
      name: '多点开花（RSP 同步跑赢）',
    },
  ]

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            Interactive Lab · L07（今日课程专属沙盘）
          </span>
          <h4 className="text-sm sm:text-base font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            市场广度（Market Breadth）与等权标普（RSP）剪刀差模拟器
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setMegaChg(p.mega)
                setRestChg(p.rest)
                setAbove200Pct(p.pct200)
                setPresetLabel(p.name)
              }}
              className="rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer transition"
              style={{
                background: presetLabel === p.name ? 'var(--gold-soft)' : 'var(--bg-subtle)',
                color: presetLabel === p.name ? 'var(--gold)' : 'var(--ink-muted)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Left: Sliders */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-xl p-3 space-y-2.5" style={{ background: 'var(--bg-subtle)' }}>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">前 7 大巨头涨跌幅（占 SPY 权重 ~33%）</span>
                <span className="font-mono-num font-bold" style={{ color: megaChg >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
                  {megaChg >= 0 ? '+' : ''}{megaChg.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={-4.0}
                max={4.0}
                step={0.1}
                value={megaChg}
                onChange={(e) => {
                  setPresetLabel('自定义盘面测试')
                  setMegaChg(parseFloat(e.target.value))
                }}
                className="apex-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">其余 493 只标普成分股涨跌幅</span>
                <span className="font-mono-num font-bold" style={{ color: restChg >= 0 ? 'var(--bull)' : 'var(--bear)' }}>
                  {restChg >= 0 ? '+' : ''}{restChg.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={-3.0}
                max={3.0}
                step={0.1}
                value={restChg}
                onChange={(e) => {
                  setPresetLabel('自定义盘面测试')
                  setRestChg(parseFloat(e.target.value))
                }}
                className="apex-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">全市场站上 200 日均线股票占比</span>
                <span className="font-mono-num font-bold" style={{ color: above200Pct >= 60 ? 'var(--bull)' : above200Pct >= 45 ? 'var(--warn)' : 'var(--bear)' }}>
                  {above200Pct}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={85}
                step={1}
                value={above200Pct}
                onChange={(e) => {
                  setPresetLabel('自定义盘面测试')
                  setAbove200Pct(parseInt(e.target.value, 10))
                }}
                className="apex-slider"
              />
            </div>
          </div>

          <div
            className="rounded-xl p-3.5 space-y-1.5 text-xs leading-relaxed"
            style={{ background: verdict.bg, border: `1.5px solid ${verdict.color}` }}
          >
            <div className="font-bold text-sm" style={{ color: verdict.color }}>
              {verdict.title}
            </div>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--ink-navy)' }}>
              当前情景：{presetLabel}
            </div>
            <p className="m-0 text-xs">{verdict.msg}</p>
          </div>
        </div>

        {/* Right: SPY vs RSP Bars + 25-tile Breadth Matrix */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl p-4 space-y-3" style={{ background: 'var(--bg-subtle)' }}>
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--ink-navy)' }}>
              <span>市值加权 SPY vs 等权标普 RSP 模拟表现</span>
              <span
                className="font-mono-num px-2 py-0.5 rounded-full text-[11px]"
                style={{
                  background: spread >= 0 ? 'var(--bull-soft)' : 'var(--bear-soft)',
                  color: spread >= 0 ? 'var(--bull)' : 'var(--bear)',
                }}
              >
                RSP − SPY 剪刀差: {spread >= 0 ? '+' : ''}{spread.toFixed(2)}%
              </span>
            </div>

            {[
              { name: 'SPY（市值加权 · 前7大占33%）', val: spyChg },
              { name: 'RSP（等权标普 · 500家各占0.2%）', val: rspChg },
            ].map((row) => {
              const widthPct = Math.min(100, Math.max(8, Math.abs(row.val) * 26))
              const pos = row.val >= 0
              return (
                <div key={row.name}>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-semibold">{row.name}</span>
                    <span className="font-mono-num font-bold" style={{ color: pos ? 'var(--bull)' : 'var(--bear)' }}>
                      {pos ? '+' : ''}{row.val.toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden bg-slate-400/20">
                    <motion.div
                      animate={{ width: `${widthPct}%` }}
                      transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                      className="h-full rounded-full"
                      style={{ background: pos ? 'var(--bull)' : 'var(--bear)' }}
                    />
                  </div>
                </div>
              )
            })}

            {/* Breadth Tile Heatmap */}
            <div className="pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
              <div className="flex items-center justify-between text-[11px] mb-2" style={{ color: 'var(--ink-muted)' }}>
                <span>盘面真实涨跌分布热力格（左 7 格 = 巨头 · 右 18 格 = 493 普通股）</span>
                <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-navy)' }}>
                  {megaGreenCount + restGreenCount}/25 偏多
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                {Array.from({ length: 7 }).map((_, idx) => {
                  const up = idx < megaGreenCount
                  return (
                    <motion.div
                      key={`m-${idx}`}
                      animate={{ scale: up ? 1 : 0.94 }}
                      className="h-6 rounded-md flex items-center justify-center text-[9px] font-bold text-white"
                      style={{
                        background: up ? 'var(--bull)' : 'var(--bear)',
                        border: '1.5px solid var(--gold)',
                      }}
                      title="超级权重巨头"
                    >
                      M{idx + 1}
                    </motion.div>
                  )
                })}
                {Array.from({ length: 18 }).map((_, idx) => {
                  const up = idx < restGreenCount
                  return (
                    <motion.div
                      key={`r-${idx}`}
                      animate={{ opacity: up ? 0.92 : 0.72 }}
                      className="h-6 rounded-md flex items-center justify-center text-[9px] font-mono-num text-white"
                      style={{
                        background: up ? 'rgba(16,185,129,0.75)' : 'rgba(244,63,94,0.75)',
                      }}
                      title="普通成分股"
                    >
                      ·
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const LessonSandboxDispatcher: React.FC<{
  lessonId: string
  fallbackConcept?: Chart4Concept
}> = ({ lessonId, fallbackConcept }) => {
  if (lessonId === 'L01') return <VixLab />
  if (lessonId === 'L02') return <DurationLab />
  if (lessonId === 'L03') return <DxySeesawLab />
  if (lessonId === 'L04') return <FedExpectationLab />
  if (lessonId === 'L05') return <MerrillClockLab />
  if (lessonId === 'L06') return <RrgRotationLab />
  if (lessonId === 'L07') return <MarketBreadthLab />
  if (['L21', 'L22', 'L23', 'L24', 'L25'].includes(lessonId)) return <OptionPayoffLab />
  if (['L31', 'L32', 'L33', 'L34', 'L35'].includes(lessonId)) return <QuantMechanismLab lessonId={lessonId} />
  if (fallbackConcept) return <GenericConceptCompare concept={fallbackConcept} />
  return <DxySeesawLab />
}
