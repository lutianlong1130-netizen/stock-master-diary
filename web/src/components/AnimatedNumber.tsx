import React, { useEffect, useState } from 'react'

/**
 * Animates the primary numeric token inside a formatted price/metric string
 * (e.g., "$733.10", "7,344.73", "4.93%", "23.95") on value change.
 */
export const AnimatedNumber: React.FC<{ value: string; className?: string }> = ({
  value,
  className,
}) => {
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    const match = value.match(/(-?\d[\d,]*(?:\.\d+)?)/)
    if (!match) {
      setDisplay(value)
      return
    }
    const rawNum = match[1]
    const target = parseFloat(rawNum.replace(/,/g, ''))
    if (Number.isNaN(target)) {
      setDisplay(value)
      return
    }
    const hasComma = rawNum.includes(',')
    const decimals = rawNum.includes('.') ? rawNum.split('.')[1].length : 0
    const prefix = value.slice(0, match.index ?? 0)
    const suffix = value.slice((match.index ?? 0) + rawNum.length)

    const startVal = target * 0.88
    const duration = 560
    const startTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = startVal + (target - startVal) * eased
      const formatted = hasComma
        ? current.toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : current.toFixed(decimals)
      setDisplay(`${prefix}${formatted}${suffix}`)
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        setDisplay(value)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value])

  return <span className={className}>{display}</span>
}
