import React from 'react'
import { motion } from 'framer-motion'
import { BarItem } from '../types'

interface AnimatedBarListProps {
  items: BarItem[]
  highlightAbs?: number
  maxAbsOverride?: number
}

export const AnimatedBarList: React.FC<AnimatedBarListProps> = ({
  items,
  highlightAbs = 2.0,
  maxAbsOverride,
}) => {
  const maxAbs =
    maxAbsOverride ??
    Math.max(1.5, ...items.map((it) => Math.abs(it.pct || 0))) * 1.12

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const pct = Number(item.pct || 0)
        const isPos = pct >= 0
        const isBig = Math.abs(pct) >= highlightAbs
        const widthPct = Math.max(3, Math.min(100, (Math.abs(pct) / maxAbs) * 100))

        return (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.035, duration: 0.32 }}
            className="group rounded-xl px-3 py-2 transition-colors"
            style={{
              background: isBig
                ? isPos
                  ? 'var(--bull-soft)'
                  : 'var(--bear-soft)'
                : 'var(--bg-subtle)',
              border: `1px solid ${
                isBig
                  ? isPos
                    ? 'rgba(16,185,129,0.28)'
                    : 'rgba(244,63,94,0.28)'
                  : 'transparent'
              }`,
            }}
          >
            <div className="flex items-center justify-between gap-2 text-xs sm:text-[13px] mb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`truncate ${isBig ? 'font-bold' : 'font-medium'}`}
                  style={{ color: 'var(--ink)' }}
                >
                  {item.name}
                </span>
                {isBig && (
                  <span
                    className="shrink-0 rounded px-1.5 py-0.2 text-[10px] font-bold"
                    style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                  >
                    ★ 异动
                  </span>
                )}
              </div>
              <span
                className="font-mono-num shrink-0 font-bold"
                style={{ color: isPos ? 'var(--bull)' : 'var(--bear)' }}
              >
                {item.pct_label}
              </span>
            </div>

            <div
              className="h-2 w-full rounded-full overflow-hidden"
              style={{ background: 'rgba(148,163,184,0.16)' }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${widthPct}%` }}
                transition={{
                  type: 'spring',
                  stiffness: 120,
                  damping: 20,
                  delay: 0.06 + idx * 0.03,
                }}
                className="h-full rounded-full"
                style={{
                  background: isPos
                    ? 'linear-gradient(90deg, var(--bull), #34D399)'
                    : 'linear-gradient(90deg, var(--bear), #FB7185)',
                }}
              />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
