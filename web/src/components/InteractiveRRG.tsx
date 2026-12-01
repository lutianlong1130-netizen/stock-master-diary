import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { BriefData } from '../types'

const PALETTE = ['#0D7A5F', '#B5852A', '#235789', '#7C3AED', '#0E7490', '#B83227']

interface InteractiveRRGProps {
  allBriefsAsc: BriefData[]
  currentBriefDate: string
}

export const InteractiveRRG: React.FC<InteractiveRRGProps> = ({
  allBriefsAsc,
  currentBriefDate,
}) => {
  const initialIdx = useMemo(() => {
    const found = allBriefsAsc.findIndex((b) => b.meta.local_date === currentBriefDate)
    return found >= 0 ? found : Math.max(0, allBriefsAsc.length - 1)
  }, [allBriefsAsc, currentBriefDate])

  const [stepIdx, setStepIdx] = useState(initialIdx)
  const [playing, setPlaying] = useState(false)
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null)

  useEffect(() => {
    setStepIdx(initialIdx)
    setPlaying(false)
  }, [initialIdx])

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= allBriefsAsc.length - 1) {
          setPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 1500)
    return () => window.clearInterval(timer)
  }, [playing, allBriefsAsc.length])

  const activeBrief = allBriefsAsc[stepIdx] ?? allBriefsAsc[allBriefsAsc.length - 1]
  const themes = activeBrief?.chart3_themes ?? []

  const w = 640
  const h = 380
  const pad = { l: 52, r: 24, t: 24, b: 44 }
  const pw = w - pad.l - pad.r
  const ph = h - pad.t - pad.b
  const midX = pad.l + pw / 2
  const midY = pad.t + ph / 2

  const mapX = (v: number) => {
    const clamped = Math.max(92.5, Math.min(107.5, v))
    return pad.l + ((clamped - 92) / 16) * pw
  }
  const mapY = (v: number) => {
    const clamped = Math.max(93.5, Math.min(106.5, v))
    return pad.t + ph - ((clamped - 93) / 14) * ph
  }

  const handleReplay = () => {
    if (allBriefsAsc.length <= 1) return
    if (playing) {
      setPlaying(false)
    } else {
      if (stepIdx >= allBriefsAsc.length - 1) {
        setStepIdx(0)
      }
      setPlaying(true)
    }
  }

  return (
    <div className="editorial-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
            >
              Interactive RRG
            </span>
            <span className="font-mono-num text-xs" style={{ color: 'var(--ink-muted)' }}>
              {activeBrief?.meta.local_date}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold mt-1 mb-0" style={{ color: 'var(--ink-navy)' }}>
            阶段主线相对强弱与动量迁移四象限
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
            style={{ background: 'var(--gold)' }}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? '暂停轨迹' : '播放多日轮动'}
          </button>
          <button
            onClick={() => {
              setPlaying(false)
              setStepIdx(allBriefsAsc.length - 1)
              setFocusedIdx(null)
            }}
            className="rounded-xl p-1.5 transition cursor-pointer"
            style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
            title="重置至最新交易日"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Multi-day timeline scrubber */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-3">
        {allBriefsAsc.map((b, i) => {
          const active = i === stepIdx
          return (
            <button
              key={b.meta.local_date}
              onClick={() => {
                setPlaying(false)
                setStepIdx(i)
              }}
              className="shrink-0 rounded-full px-3 py-1 font-mono-num text-xs font-semibold transition cursor-pointer"
              style={{
                background: active ? 'var(--ink-navy)' : 'var(--bg-subtle)',
                color: active ? 'var(--bg)' : 'var(--ink-muted)',
              }}
            >
              {b.meta.local_date.slice(5)}
            </button>
          )
        })}
        <span className="text-[11px] ml-1 shrink-0" style={{ color: 'var(--ink-muted)' }}>
          空心起点 → 实心当前位置
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7">
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto rounded-xl overflow-hidden">
            <defs>
              {PALETTE.map((col, idx) => (
                <marker
                  key={idx}
                  id={`rrg-arrow-${idx}`}
                  markerWidth="7"
                  markerHeight="7"
                  refX="5"
                  refY="3.5"
                  orient="auto"
                >
                  <path d="M0,0 L7,3.5 L0,7 Z" fill={col} />
                </marker>
              ))}
            </defs>

            {/* Four quadrants */}
            <rect x={pad.l} y={pad.t} width={pw / 2} height={ph / 2} fill="var(--info-soft)" opacity="0.7" />
            <rect x={midX} y={pad.t} width={pw / 2} height={ph / 2} fill="var(--bull-soft)" opacity="0.8" />
            <rect x={pad.l} y={midY} width={pw / 2} height={ph / 2} fill="var(--bear-soft)" opacity="0.7" />
            <rect x={midX} y={midY} width={pw / 2} height={ph / 2} fill="var(--warn-soft)" opacity="0.7" />
            <rect
              x={pad.l}
              y={pad.t}
              width={pw}
              height={ph}
              fill="none"
              stroke="var(--surface-border-strong)"
              strokeWidth="1.2"
              rx="8"
            />

            {/* Crosshairs */}
            <line
              x1={midX}
              y1={pad.t}
              x2={midX}
              y2={pad.t + ph}
              stroke="var(--ink-muted)"
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity="0.55"
            />
            <line
              x1={pad.l}
              y1={midY}
              x2={pad.l + pw}
              y2={midY}
              stroke="var(--ink-muted)"
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity="0.55"
            />

            {/* Quadrant labels */}
            <text x={pad.l + 10} y={pad.t + 18} fontSize="11" fontWeight="700" fill="var(--info)">
              ↖ 超跌修复 (Improving)
            </text>
            <text x={pad.l + pw - 10} y={pad.t + 18} fontSize="11" fontWeight="700" textAnchor="end" fill="var(--bull)">
              领涨主升 (Leading) ↗
            </text>
            <text x={pad.l + 10} y={pad.t + ph - 10} fontSize="11" fontWeight="700" fill="var(--bear)">
              ↙ 弱势承压 (Lagging)
            </text>
            <text x={pad.l + pw - 10} y={pad.t + ph - 10} fontSize="11" fontWeight="700" textAnchor="end" fill="var(--warn)">
              高位分歧 (Weakening) ↘
            </text>

            {/* Axis captions */}
            <text x={midX} y={h - 12} fontSize="11" fontWeight="600" textAnchor="middle" fill="var(--ink-muted)">
              相对强弱 RS-Ratio（跑输 ◀ 100 ▶ 跑赢）
            </text>
            <text
              x={16}
              y={midY}
              fontSize="11"
              fontWeight="600"
              textAnchor="middle"
              fill="var(--ink-muted)"
              transform={`rotate(-90 16 ${midY})`}
            >
              动量加速度 RS-Momentum
            </text>

            {/* Animated nodes & collision-free labels */}
            {(() => {
              const bubblePts = themes.map((t) => ({
                x: mapX(t.rs_x),
                y: mapY(t.rs_y),
              }))
              const placed: Array<{ x0: number; x1: number; y: number }> = []

              return themes.map((t, idx) => {
                const x1 = mapX(t.prev_x)
                const y1 = mapY(t.prev_y)
                const x2 = bubblePts[idx].x
                const y2 = bubblePts[idx].y
                const col = PALETTE[idx % PALETTE.length]
                const isDim = focusedIdx !== null && focusedIdx !== idx
                const isFocus = focusedIdx === idx
                const shortName = t.name.length > 9 ? `${t.name.slice(0, 9)}…` : t.name
                const approxW = shortName.length * 10.5 + 10

                const candidates = [
                  { onRight: x2 < pad.l + pw - approxW - 22, dy: 20 },
                  { onRight: x2 < pad.l + pw - approxW - 22, dy: -16 },
                  { onRight: !(x2 < pad.l + pw - approxW - 22), dy: 20 },
                  { onRight: !(x2 < pad.l + pw - approxW - 22), dy: -16 },
                  { onRight: x2 < pad.l + pw - approxW - 22, dy: 34 },
                  { onRight: x2 < pad.l + pw - approxW - 22, dy: -30 },
                ]

                let chosen = candidates[0]
                for (const c of candidates) {
                  const ly = y2 + c.dy
                  if (ly < pad.t + 34 || ly > pad.t + ph - 26) continue
                  const lx = c.onRight ? x2 + 13 : x2 - 13
                  const x0 = c.onRight ? lx : lx - approxW
                  const x1b = c.onRight ? lx + approxW : lx
                  if (x0 < pad.l + 4 || x1b > pad.l + pw - 4) continue

                  const hitBubble = bubblePts.some(
                    (bp, bi) =>
                      bi !== idx &&
                      bp.x >= x0 - 12 &&
                      bp.x <= x1b + 12 &&
                      Math.abs(ly - 4 - bp.y) < 16
                  )
                  const hitLabel = placed.some(
                    (p) => !(x1b < p.x0 - 4 || x0 > p.x1 + 4) && Math.abs(ly - p.y) < 18
                  )
                  if (!hitBubble && !hitLabel) {
                    chosen = c
                    break
                  }
                }

                const lx = chosen.onRight ? x2 + 13 : x2 - 13
                const ly = Math.max(pad.t + 34, Math.min(pad.t + ph - 26, y2 + chosen.dy))
                const x0 = chosen.onRight ? lx : lx - approxW
                placed.push({ x0, x1: x0 + approxW, y: ly })

                return (
                  <motion.g
                    key={`${idx}-${t.name.slice(0, 4)}`}
                    animate={{ opacity: isDim ? 0.22 : 1 }}
                    transition={{ duration: 0.2 }}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setFocusedIdx(focusedIdx === idx ? null : idx)}
                  >
                    <motion.line
                      initial={false}
                      animate={{ x1, y1, x2, y2 }}
                      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                      stroke={col}
                      strokeWidth={isFocus ? 3 : 2.2}
                      strokeDasharray="4,3"
                      markerEnd={`url(#rrg-arrow-${idx % PALETTE.length})`}
                    />
                    <motion.circle
                      initial={false}
                      animate={{ cx: x1, cy: y1 }}
                      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                      r="4.5"
                      fill="var(--bg)"
                      stroke={col}
                      strokeWidth="2"
                    />
                    {isFocus && (
                      <motion.circle
                        animate={{ cx: x2, cy: y2, r: [11, 18, 11], opacity: [0.55, 0.1, 0.55] }}
                        transition={{ duration: 1.6, repeat: Infinity }}
                        fill={col}
                      />
                    )}
                    <motion.circle
                      initial={false}
                      animate={{ cx: x2, cy: y2, r: isFocus ? 12 : 10 }}
                      transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                      fill={col}
                    />
                    <motion.text
                      initial={false}
                      animate={{ x: x2, y: y2 + 3.5 }}
                      transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                      fontSize="10"
                      fontWeight="700"
                      textAnchor="middle"
                      fill="#FFFFFF"
                    >
                      {idx + 1}
                    </motion.text>
                    <motion.rect
                      initial={false}
                      animate={{ x: x0 - 3, y: ly - 11 }}
                      transition={{ type: 'spring', stiffness: 130, damping: 20 }}
                      width={approxW + 2}
                      height="16"
                      rx="4"
                      fill="var(--bg-elevated)"
                      opacity="0.88"
                    />
                    <motion.text
                      initial={false}
                      animate={{ x: lx, y: ly }}
                      transition={{ type: 'spring', stiffness: 130, damping: 20 }}
                      fontSize="10.5"
                      fontWeight="700"
                      textAnchor={chosen.onRight ? 'start' : 'end'}
                      fill="var(--ink)"
                    >
                      {shortName}
                    </motion.text>
                  </motion.g>
                )
              })
            })()}
          </svg>
        </div>

        {/* Interactive Legend */}
        <div className="lg:col-span-5 space-y-2">
          {themes.map((t, idx) => {
            const col = PALETTE[idx % PALETTE.length]
            const isFocus = focusedIdx === idx
            return (
              <button
                key={t.name}
                onClick={() => setFocusedIdx(isFocus ? null : idx)}
                className="w-full text-left rounded-xl p-2.5 transition flex items-center gap-2.5 cursor-pointer"
                style={{
                  background: isFocus ? 'var(--gold-soft)' : 'var(--bg-subtle)',
                  border: `1px solid ${isFocus ? 'var(--gold-border)' : 'transparent'}`,
                }}
              >
                <span
                  className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: col }}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold truncate" style={{ color: 'var(--ink-navy)' }}>
                    {t.name}
                  </div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                    {t.status}
                  </div>
                </div>
                <span className="font-mono-num text-[10px] shrink-0" style={{ color: 'var(--ink-muted)' }}>
                  ({t.rs_x.toFixed(1)}, {t.rs_y.toFixed(1)})
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
