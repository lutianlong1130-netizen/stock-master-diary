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

export const LessonSandboxDispatcher: React.FC<{
  lessonId: string
  fallbackConcept?: Chart4Concept
}> = ({ lessonId, fallbackConcept }) => {
  if (lessonId === 'L01') return <VixLab />
  if (lessonId === 'L02') return <DurationLab />
  if (lessonId === 'L03') return <DxySeesawLab />
  if (lessonId === 'L04') return <FedExpectationLab />
  if (['L21', 'L22', 'L23', 'L24', 'L25'].includes(lessonId)) return <OptionPayoffLab />
  if (['L31', 'L32', 'L33', 'L34', 'L35'].includes(lessonId)) return <QuantMechanismLab lessonId={lessonId} />
  if (fallbackConcept) return <GenericConceptCompare concept={fallbackConcept} />
  return <DxySeesawLab />
}
