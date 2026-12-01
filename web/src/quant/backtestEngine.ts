import {
  QuantMetrics,
  QuantPricesData,
  QuantSignalAsset,
  TrackerData,
} from '../types'

export interface QuantBacktestConfig {
  riskyTickers: string[]
  safeTicker: string
  topK: number
  shortMom: number
  longMom: number
  volWindow: number
  targetVol: number
  killSwitchDd: number
  cooldownDays: number
  feeRate: number
  useKillSwitch: boolean
  useAbsoluteMom: boolean
  useInvVol: boolean
  cheatLookahead: boolean
}

export const DEFAULT_QUANT_CONFIG: QuantBacktestConfig = {
  riskyTickers: ['QQQ', 'SPY', 'GLD', 'TLT'],
  safeTicker: 'SHY',
  topK: 2,
  shortMom: 63,
  longMom: 126,
  volWindow: 60,
  targetVol: 0.15,
  killSwitchDd: 0.10,
  cooldownDays: 15,
  feeRate: 0.001,
  useKillSwitch: true,
  useAbsoluteMom: true,
  useInvVol: true,
  cheatLookahead: false,
}

export interface QuantBacktestResult {
  tickers: string[]
  dates: string[]
  equity: number[]
  benchmark: number[]
  drawdown: number[]
  benchmarkDrawdown: number[]
  weights: number[][]
  turnover: number[]
  safetyMode: boolean[]
  killSwitchTriggers: number
  nextDayWeights: Record<string, number>
  metrics: QuantMetrics
  benchmarkMetrics: QuantMetrics
  latestState: {
    date: string
    safetyMode: boolean
    daysInSafety: number
    recent60dDd: number
    distanceToKillSwitch: number
    spyClose: number
    spySma50: number
    spyMom20: number
  }
  latestAssets: QuantSignalAsset[]
}

export interface DayAnatomyDetail {
  date: string
  rawIndex: number
  validIndex: number
  isRebalanceDay: boolean
  isMonthEnd: boolean
  exitedSafetyToday: boolean
  stepA: {
    lockedWeights: Record<string, number>
    assetDailyReturns: Record<string, number>
    grossReturn: number
    pendingCostPaid: number
    netReturn: number
    equityBefore: number
    equityAfter: number
  }
  stepB: {
    driftedWeights: Record<string, number>
  }
  stepC: {
    recentPeak60d: number
    recentDd60d: number
    killSwitchThreshold: number
    safetyModeBefore: boolean
    safetyModeAfter: boolean
    daysInSafety: number
    spyClose: number
    spySma50: number
    spyMom20: number
  }
  stepD: {
    assetScores: Array<{
      ticker: string
      momShort: number
      momLong: number
      momScore: number
      annVol: number
      eligible: boolean
      selected: boolean
      invVolRawWeight: number
      nextWeight: number
    }>
    estPortVol: number
    targetVol: number
    volScale: number
    nextWeights: Record<string, number>
    oneWayTurnover: number
    nextPendingCost: number
  }
}

function sampleMean(xs: number[]): number {
  if (xs.length === 0) return 0
  let s = 0
  for (let i = 0; i < xs.length; i++) s += xs[i]
  return s / xs.length
}

function sampleStd(xs: number[]): number {
  const n = xs.length
  if (n < 2) return 0
  const m = sampleMean(xs)
  let ss = 0
  for (let i = 0; i < n; i++) {
    const d = xs[i] - m
    ss += d * d
  }
  return Math.sqrt(Math.max(0, ss / (n - 1)))
}

function sampleCovMatrix(seriesList: number[][]): number[][] {
  const k = seriesList.length
  if (k === 0) return []
  const n = seriesList[0].length
  if (n < 2) return Array.from({ length: k }, () => Array(k).fill(0))
  const means = seriesList.map((col) => sampleMean(col))
  const cov = Array.from({ length: k }, () => Array(k).fill(0))
  for (let i = 0; i < k; i++) {
    for (let j = i; j < k; j++) {
      let s = 0
      for (let t = 0; t < n; t++) {
        s += (seriesList[i][t] - means[i]) * (seriesList[j][t] - means[j])
      }
      const val = s / (n - 1)
      cov[i][j] = val
      cov[j][i] = val
    }
  }
  return cov
}

export function calcQuantMetrics(
  dates: string[],
  eqSeries: number[],
  turnoverSeries: number[] | null = null,
  rf = 0.02
): QuantMetrics {
  if (eqSeries.length < 2) {
    return {
      total_return: 0,
      cagr: 0,
      ann_vol: 0,
      sharpe: 0,
      sortino: 0,
      max_dd: 0,
      calmar: 0,
      monthly_win_rate: 0,
      ann_turnover: 0,
    }
  }

  const dailyR: number[] = []
  for (let i = 1; i < eqSeries.length; i++) {
    dailyR.push(eqSeries[i] / eqSeries[i - 1] - 1)
  }
  const nYears = Math.max(dailyR.length / 252, 1e-6)
  const totalRet = eqSeries[eqSeries.length - 1] / eqSeries[0] - 1
  const cagr = Math.pow(eqSeries[eqSeries.length - 1] / eqSeries[0], 1 / nYears) - 1
  const dailyStd = sampleStd(dailyR)
  const annVol = dailyStd * Math.sqrt(252)

  const excessMean = sampleMean(dailyR.map((r) => r - rf / 252))
  const sharpe = dailyStd > 0 ? (excessMean / dailyStd) * Math.sqrt(252) : 0

  const downside = dailyR.filter((r) => r < 0)
  const downStd = downside.length > 1 ? sampleStd(downside) * Math.sqrt(252) : 1e-6
  const sortino = (cagr - rf) / Math.max(downStd, 1e-6)

  let peak = eqSeries[0]
  let maxDd = 0
  for (let i = 0; i < eqSeries.length; i++) {
    if (eqSeries[i] > peak) peak = eqSeries[i]
    const dd = eqSeries[i] / peak - 1
    if (dd < maxDd) maxDd = dd
  }
  const calmar = maxDd < 0 ? cagr / Math.abs(maxDd) : 0

  const monthLast: number[] = []
  for (let i = 0; i < dates.length; i++) {
    if (i === dates.length - 1 || dates[i].slice(0, 7) !== dates[i + 1].slice(0, 7)) {
      monthLast.push(eqSeries[i])
    }
  }
  let wins = 0
  let totalMonths = 0
  for (let i = 1; i < monthLast.length; i++) {
    totalMonths++
    if (monthLast[i] / monthLast[i - 1] - 1 > 0) wins++
  }
  const winRate = totalMonths > 0 ? wins / totalMonths : 0

  let annTurnover = 0
  if (turnoverSeries) {
    let sumTo = 0
    for (let i = 0; i < turnoverSeries.length; i++) sumTo += turnoverSeries[i]
    annTurnover = sumTo / nYears
  }

  return {
    total_return: totalRet,
    cagr,
    ann_vol: annVol,
    sharpe,
    sortino,
    max_dd: maxDd,
    calmar,
    monthly_win_rate: winRate,
    ann_turnover: annTurnover,
  }
}

function computeDrawdownSeries(eq: number[]): number[] {
  let peak = eq[0] || 1
  return eq.map((v) => {
    if (v > peak) peak = v
    return v / peak - 1
  })
}

export function runQuantBacktest(
  pricesData: QuantPricesData,
  config: QuantBacktestConfig
): QuantBacktestResult {
  const riskyCols = config.riskyTickers.filter((t) => t !== config.safeTicker && pricesData.prices[t])
  const tickers = [...riskyCols, config.safeTicker]
  const nAssets = tickers.length
  const safeIdx = tickers.indexOf(config.safeTicker)
  const nRisky = riskyCols.length

  const dates = pricesData.dates
  const nDays = dates.length
  const pxByAsset = tickers.map((t) => pricesData.prices[t])
  const spyPx = pricesData.prices['SPY']

  const dailyRet: number[][] = Array.from({ length: nAssets }, () => Array(nDays).fill(0))
  for (let a = 0; a < nAssets; a++) {
    const p = pxByAsset[a]
    const r = dailyRet[a]
    for (let t = 1; t < nDays; t++) {
      r[t] = p[t - 1] > 0 ? p[t] / p[t - 1] - 1 : 0
    }
  }

  const momScore: Array<Array<number | null>> = Array.from({ length: nRisky }, () =>
    Array(nDays).fill(null)
  )
  const annVol: Array<Array<number | null>> = Array.from({ length: nRisky }, () =>
    Array(nDays).fill(null)
  )
  for (let a = 0; a < nRisky; a++) {
    const p = pxByAsset[a]
    const r = dailyRet[a]
    for (let t = 0; t < nDays; t++) {
      if (t >= config.longMom && t >= config.shortMom) {
        const ms = p[t] / p[t - config.shortMom] - 1
        const ml = p[t] / p[t - config.longMom] - 1
        momScore[a][t] = 0.5 * ms + 0.5 * ml
      }
      if (t >= config.volWindow - 1) {
        annVol[a][t] = sampleStd(r.slice(t - config.volWindow + 1, t + 1)) * Math.sqrt(252)
      }
    }
  }

  const spySma50: Array<number | null> = Array(nDays).fill(null)
  const spyMom20: Array<number | null> = Array(nDays).fill(null)
  for (let t = 0; t < nDays; t++) {
    if (t >= 49) {
      let s = 0
      for (let k = t - 49; k <= t; k++) s += spyPx[k]
      spySma50[t] = s / 50
    }
    if (t >= 20) {
      spyMom20[t] = spyPx[t] / spyPx[t - 20] - 1
    }
  }

  const isMonthEnd = Array(nDays).fill(false)
  for (let t = 0; t < nDays - 1; t++) {
    if (dates[t].slice(0, 7) !== dates[t + 1].slice(0, 7)) {
      isMonthEnd[t] = true
    }
  }
  isMonthEnd[nDays - 1] = true

  const startIdx = Math.max(config.longMom, config.volWindow) + 1
  const equity = Array(nDays).fill(1)
  const weightsHist: number[][] = Array.from({ length: nDays }, () => Array(nAssets).fill(0))
  const turnoverHist = Array(nDays).fill(0)
  const safetyHist: boolean[] = Array(nDays).fill(false)

  let currW = Array(nAssets).fill(0)
  currW[safeIdx] = 1
  let pendingCost = 0

  let safetyMode = false
  let daysInSafety = 0
  let killSwitchTriggers = 0

  const computeTargetWeights = (t: number): number[] => {
    const candidates: Array<{ idx: number; score: number }> = []
    for (let a = 0; a < nRisky; a++) {
      const sc = momScore[a][t]
      const vl = annVol[a][t]
      if (sc !== null && vl !== null && (!config.useAbsoluteMom || sc > 0)) {
        candidates.push({ idx: a, score: sc })
      }
    }
    candidates.sort((x, y) => y.score - x.score)
    const selected = candidates.slice(0, config.topK).map((c) => c.idx)

    const outW = Array(nAssets).fill(0)
    if (selected.length === 0) {
      outW[safeIdx] = 1
      return outW
    }

    let rawW: number[]
    if (config.useInvVol) {
      const invVols = selected.map((a) => 1 / Math.max(annVol[a][t] ?? 0.01, 0.01))
      const invSum = invVols.reduce((acc, v) => acc + v, 0)
      rawW = invVols.map((v) => v / invSum)

      const covStart = Math.max(0, t - config.volWindow)
      const cols = selected.map((a) => dailyRet[a].slice(covStart, t + 1))
      const subCov = sampleCovMatrix(cols)
      let portVar = 0
      for (let i = 0; i < selected.length; i++) {
        for (let j = 0; j < selected.length; j++) {
          portVar += rawW[i] * (subCov[i][j] * 252) * rawW[j]
        }
      }
      const estPortVol = Math.sqrt(Math.max(0, portVar))
      const scale = Math.min(1, config.targetVol / Math.max(estPortVol, 0.01))

      let allocated = 0
      for (let i = 0; i < selected.length; i++) {
        const wScaled = rawW[i] * scale
        outW[selected[i]] = wScaled
        allocated += wScaled
      }
      outW[safeIdx] = Math.max(0, 1 - allocated)
    } else {
      const eqW = 1 / selected.length
      for (let i = 0; i < selected.length; i++) {
        outW[selected[i]] = eqW
      }
    }
    return outW
  }

  for (let t = startIdx; t < nDays; t++) {
    const dayR = dailyRet.map((arr) => arr[t])

    // Educational Lookahead Toggle: peeks at today's close signal to earn today's return!
    const realizedW = config.cheatLookahead ? computeTargetWeights(t) : currW

    let portGrossRet = 0
    for (let a = 0; a < nAssets; a++) portGrossRet += realizedW[a] * dayR[a]
    const portNetRet = portGrossRet - pendingCost
    equity[t] = equity[t - 1] * (1 + portNetRet)
    weightsHist[t] = [...realizedW]
    safetyHist[t] = safetyMode
    pendingCost = 0

    // Step B: drift
    const drifted = realizedW.map((w, a) => w * (1 + dayR[a]))
    const driftedSum = drifted.reduce((acc, v) => acc + v, 0)
    const wAfterClose = driftedSum > 0 ? drifted.map((d) => d / driftedSum) : [...realizedW]

    // Step C: NoFx Kill Switch
    const windowStart = Math.max(startIdx, t - 60)
    let recentPeak = equity[windowStart]
    for (let k = windowStart; k <= t; k++) {
      if (equity[k] > recentPeak) recentPeak = equity[k]
    }
    const recentDd = equity[t] / recentPeak - 1

    let exitedSafetyToday = false
    if (config.useKillSwitch) {
      if (!safetyMode) {
        if (recentDd <= -config.killSwitchDd) {
          safetyMode = true
          daysInSafety = 0
          killSwitchTriggers++
        }
      } else {
        daysInSafety++
        const sma50Val = spySma50[t]
        const mom20Val = spyMom20[t]
        if (
          daysInSafety >= config.cooldownDays &&
          sma50Val !== null &&
          mom20Val !== null &&
          spyPx[t] > sma50Val &&
          mom20Val > 0
        ) {
          safetyMode = false
          exitedSafetyToday = true
        }
      }
    }

    // Step D: T+1 target weights
    let nextW = [...wAfterClose]
    const isRebalanceDay = isMonthEnd[t] || t === startIdx || exitedSafetyToday
    if (safetyMode) {
      nextW = Array(nAssets).fill(0)
      nextW[safeIdx] = 1
    } else if (isRebalanceDay) {
      nextW = computeTargetWeights(t)
    }

    let sumAbsDiff = 0
    for (let a = 0; a < nAssets; a++) sumAbsDiff += Math.abs(nextW[a] - wAfterClose[a])
    const dailyTo = 0.5 * sumAbsDiff
    if (dailyTo > 1e-6) {
      turnoverHist[t] = dailyTo
      pendingCost = 2 * dailyTo * config.feeRate
    }
    currW = nextW
  }

  const validDates = dates.slice(startIdx)
  const eqBase = equity[startIdx]
  const eqNorm = equity.slice(startIdx).map((v) => v / eqBase)
  const spyBase = spyPx[startIdx]
  const benchNorm = spyPx.slice(startIdx).map((v) => v / spyBase)
  const toSlice = turnoverHist.slice(startIdx)

  const recentWindowStart = Math.max(startIdx, nDays - 1 - 60)
  let latestPeak = equity[recentWindowStart]
  for (let k = recentWindowStart; k < nDays; k++) {
    if (equity[k] > latestPeak) latestPeak = equity[k]
  }
  const latestRecentDd = equity[nDays - 1] / latestPeak - 1

  const nextDayWeights: Record<string, number> = {}
  tickers.forEach((t, i) => {
    nextDayWeights[t] = currW[i]
  })

  const latestAssets: QuantSignalAsset[] = riskyCols.map((ticker, a) => {
    const pxArr = pxByAsset[a]
    const last = pxArr[nDays - 1]
    const m3 = last / pxArr[nDays - 1 - config.shortMom] - 1
    const m6 = last / pxArr[nDays - 1 - config.longMom] - 1
    const sc = momScore[a][nDays - 1] ?? 0
    const vl = annVol[a][nDays - 1] ?? 0
    const w = currW[a]
    let reason = '动量为正但排名未进 Top K'
    if (safetyMode) reason = '熔断避险触发，暂停进攻'
    else if (config.useAbsoluteMom && sc <= 0) reason = '绝对动量 <= 0，被滤网拦截'
    else if (w > 0.005) reason = `动量前 ${config.topK} 名 + ${config.useInvVol ? '反波动率控仓' : '等权'}入选`

    return {
      ticker,
      price: last,
      mom_3m: m3,
      mom_6m: m6,
      mom_score: sc,
      ann_vol: vl,
      target_weight: w,
      selected: w > 0.005,
      reason,
    }
  })
  latestAssets.sort((a, b) => b.mom_score - a.mom_score)

  return {
    tickers,
    dates: validDates,
    equity: eqNorm,
    benchmark: benchNorm,
    drawdown: computeDrawdownSeries(eqNorm),
    benchmarkDrawdown: computeDrawdownSeries(benchNorm),
    weights: weightsHist.slice(startIdx),
    turnover: toSlice,
    safetyMode: safetyHist.slice(startIdx),
    killSwitchTriggers,
    nextDayWeights,
    metrics: calcQuantMetrics(validDates, eqNorm, toSlice),
    benchmarkMetrics: calcQuantMetrics(validDates, benchNorm, null),
    latestState: {
      date: dates[nDays - 1],
      safetyMode,
      daysInSafety,
      recent60dDd: latestRecentDd,
      distanceToKillSwitch: config.killSwitchDd + latestRecentDd,
      spyClose: spyPx[nDays - 1],
      spySma50: spySma50[nDays - 1] ?? 0,
      spyMom20: spyMom20[nDays - 1] ?? 0,
    },
    latestAssets,
  }
}

export function inspectTradingDay(
  pricesData: QuantPricesData,
  config: QuantBacktestConfig,
  targetDate: string
): DayAnatomyDetail | null {
  const riskyCols = config.riskyTickers.filter((t) => t !== config.safeTicker && pricesData.prices[t])
  const tickers = [...riskyCols, config.safeTicker]
  const nAssets = tickers.length
  const safeIdx = tickers.indexOf(config.safeTicker)
  const nRisky = riskyCols.length
  const dates = pricesData.dates
  const nDays = dates.length
  const pxByAsset = tickers.map((t) => pricesData.prices[t])
  const spyPx = pricesData.prices['SPY']

  const startIdx = Math.max(config.longMom, config.volWindow) + 1
  const rawIndex = dates.indexOf(targetDate)
  if (rawIndex < startIdx || rawIndex >= nDays) return null

  const dailyRet: number[][] = Array.from({ length: nAssets }, () => Array(nDays).fill(0))
  for (let a = 0; a < nAssets; a++) {
    const p = pxByAsset[a]
    for (let t = 1; t < nDays; t++) {
      dailyRet[a][t] = p[t - 1] > 0 ? p[t] / p[t - 1] - 1 : 0
    }
  }

  const momScore: Array<Array<number | null>> = Array.from({ length: nRisky }, () =>
    Array(nDays).fill(null)
  )
  const annVol: Array<Array<number | null>> = Array.from({ length: nRisky }, () =>
    Array(nDays).fill(null)
  )
  for (let a = 0; a < nRisky; a++) {
    const p = pxByAsset[a]
    const r = dailyRet[a]
    for (let t = 0; t < nDays; t++) {
      if (t >= config.longMom && t >= config.shortMom) {
        momScore[a][t] = 0.5 * (p[t] / p[t - config.shortMom] - 1) + 0.5 * (p[t] / p[t - config.longMom] - 1)
      }
      if (t >= config.volWindow - 1) {
        annVol[a][t] = sampleStd(r.slice(t - config.volWindow + 1, t + 1)) * Math.sqrt(252)
      }
    }
  }

  const spySma50: Array<number | null> = Array(nDays).fill(null)
  const spyMom20: Array<number | null> = Array(nDays).fill(null)
  for (let t = 0; t < nDays; t++) {
    if (t >= 49) {
      let s = 0
      for (let k = t - 49; k <= t; k++) s += spyPx[k]
      spySma50[t] = s / 50
    }
    if (t >= 20) spyMom20[t] = spyPx[t] / spyPx[t - 20] - 1
  }

  const isMonthEnd = Array(nDays).fill(false)
  for (let t = 0; t < nDays - 1; t++) {
    if (dates[t].slice(0, 7) !== dates[t + 1].slice(0, 7)) isMonthEnd[t] = true
  }
  isMonthEnd[nDays - 1] = true

  const equity = Array(nDays).fill(1)
  let currW = Array(nAssets).fill(0)
  currW[safeIdx] = 1
  let pendingCost = 0
  let safetyMode = false
  let daysInSafety = 0

  for (let t = startIdx; t <= rawIndex; t++) {
    const dayR = dailyRet.map((arr) => arr[t])
    const lockedW = [...currW]
    let grossRet = 0
    for (let a = 0; a < nAssets; a++) grossRet += lockedW[a] * dayR[a]
    const costPaid = pendingCost
    const netRet = grossRet - costPaid
    const eqBefore = equity[t - 1]
    equity[t] = eqBefore * (1 + netRet)
    pendingCost = 0

    const drifted = lockedW.map((w, a) => w * (1 + dayR[a]))
    const dSum = drifted.reduce((acc, v) => acc + v, 0)
    const wAfterClose = dSum > 0 ? drifted.map((d) => d / dSum) : [...lockedW]

    const windowStart = Math.max(startIdx, t - 60)
    let recentPeak = equity[windowStart]
    for (let k = windowStart; k <= t; k++) {
      if (equity[k] > recentPeak) recentPeak = equity[k]
    }
    const recentDd = equity[t] / recentPeak - 1
    const safetyBefore = safetyMode
    let exitedSafetyToday = false

    if (config.useKillSwitch) {
      if (!safetyMode) {
        if (recentDd <= -config.killSwitchDd) {
          safetyMode = true
          daysInSafety = 0
        }
      } else {
        daysInSafety++
        const s50 = spySma50[t]
        const m20 = spyMom20[t]
        if (
          daysInSafety >= config.cooldownDays &&
          s50 !== null &&
          m20 !== null &&
          spyPx[t] > s50 &&
          m20 > 0
        ) {
          safetyMode = false
          exitedSafetyToday = true
        }
      }
    }

    let nextW = [...wAfterClose]
    const isReb = isMonthEnd[t] || t === startIdx || exitedSafetyToday
    let estPortVol = 0
    let volScale = 1
    const rawInvVolWeights = Array(nRisky).fill(0)
    const selectedSet = new Set<number>()

    if (safetyMode) {
      nextW = Array(nAssets).fill(0)
      nextW[safeIdx] = 1
    } else if (isReb) {
      const candidates: Array<{ idx: number; score: number }> = []
      for (let a = 0; a < nRisky; a++) {
        const sc = momScore[a][t]
        const vl = annVol[a][t]
        if (sc !== null && vl !== null && (!config.useAbsoluteMom || sc > 0)) {
          candidates.push({ idx: a, score: sc })
        }
      }
      candidates.sort((x, y) => y.score - x.score)
      const selected = candidates.slice(0, config.topK).map((c) => c.idx)
      selected.forEach((s) => selectedSet.add(s))

      nextW = Array(nAssets).fill(0)
      if (selected.length === 0) {
        nextW[safeIdx] = 1
      } else if (config.useInvVol) {
        const invVols = selected.map((a) => 1 / Math.max(annVol[a][t] ?? 0.01, 0.01))
        const invSum = invVols.reduce((acc, v) => acc + v, 0)
        const rawW = invVols.map((v) => v / invSum)
        selected.forEach((a, i) => {
          rawInvVolWeights[a] = rawW[i]
        })
        const covStart = Math.max(0, t - config.volWindow)
        const cols = selected.map((a) => dailyRet[a].slice(covStart, t + 1))
        const subCov = sampleCovMatrix(cols)
        let portVar = 0
        for (let i = 0; i < selected.length; i++) {
          for (let j = 0; j < selected.length; j++) {
            portVar += rawW[i] * (subCov[i][j] * 252) * rawW[j]
          }
        }
        estPortVol = Math.sqrt(Math.max(0, portVar))
        volScale = Math.min(1, config.targetVol / Math.max(estPortVol, 0.01))
        let alloc = 0
        selected.forEach((a, i) => {
          const w = rawW[i] * volScale
          nextW[a] = w
          alloc += w
        })
        nextW[safeIdx] = Math.max(0, 1 - alloc)
      } else {
        selected.forEach((a) => {
          rawInvVolWeights[a] = 1 / selected.length
          nextW[a] = 1 / selected.length
        })
      }
    }

    let sumAbs = 0
    for (let a = 0; a < nAssets; a++) sumAbs += Math.abs(nextW[a] - wAfterClose[a])
    const oneWayTo = 0.5 * sumAbs
    const nextPendingCost = oneWayTo > 1e-6 ? 2 * oneWayTo * config.feeRate : 0

    if (t === rawIndex) {
      const toMap = (arr: number[]) =>
        Object.fromEntries(tickers.map((tk, i) => [tk, arr[i]]))

      return {
        date: targetDate,
        rawIndex,
        validIndex: rawIndex - startIdx,
        isRebalanceDay: isReb,
        isMonthEnd: isMonthEnd[t],
        exitedSafetyToday,
        stepA: {
          lockedWeights: toMap(lockedW),
          assetDailyReturns: toMap(dayR),
          grossReturn: grossRet,
          pendingCostPaid: costPaid,
          netReturn: netRet,
          equityBefore: eqBefore / equity[startIdx],
          equityAfter: equity[t] / equity[startIdx],
        },
        stepB: {
          driftedWeights: toMap(wAfterClose),
        },
        stepC: {
          recentPeak60d: recentPeak / equity[startIdx],
          recentDd60d: recentDd,
          killSwitchThreshold: -config.killSwitchDd,
          safetyModeBefore: safetyBefore,
          safetyModeAfter: safetyMode,
          daysInSafety,
          spyClose: spyPx[t],
          spySma50: spySma50[t] ?? 0,
          spyMom20: spyMom20[t] ?? 0,
        },
        stepD: {
          assetScores: riskyCols.map((tk, a) => ({
            ticker: tk,
            momShort: pxByAsset[a][t] / pxByAsset[a][t - config.shortMom] - 1,
            momLong: pxByAsset[a][t] / pxByAsset[a][t - config.longMom] - 1,
            momScore: momScore[a][t] ?? 0,
            annVol: annVol[a][t] ?? 0,
            eligible: !config.useAbsoluteMom || (momScore[a][t] ?? 0) > 0,
            selected: selectedSet.has(a),
            invVolRawWeight: rawInvVolWeights[a],
            nextWeight: nextW[a],
          })),
          estPortVol,
          targetVol: config.targetVol,
          volScale,
          nextWeights: toMap(nextW),
          oneWayTurnover: oneWayTo,
          nextPendingCost,
        },
      }
    }

    pendingCost = nextPendingCost
    currW = nextW
  }

  return null
}

export function buildCommitteePrompt(
  result: QuantBacktestResult,
  tracker?: TrackerData | null
): string {
  const { latestState, latestAssets, nextDayWeights } = result
  const weightsStr = Object.entries(nextDayWeights)
    .filter(([, v]) => v > 0.005)
    .map(([k, v]) => `${k}: ${(v * 100).toFixed(1)}%`)
    .join(', ')

  const lines = latestAssets.map(
    (a) =>
      `- ${a.ticker}: 3M=${(a.mom_3m * 100).toFixed(2)}%, 6M=${(a.mom_6m * 100).toFixed(2)}%, 复合得分=${(a.mom_score * 100).toFixed(2)}%, 60日波动=${(a.ann_vol * 100).toFixed(2)}%, 目标仓位=${(a.target_weight * 100).toFixed(1)}%`
  )
  lines.push(
    `- SHY (短债现金避险): 目标仓位=${((nextDayWeights['SHY'] ?? 0) * 100).toFixed(1)}%`
  )

  const reg = tracker?.current_regime
  const anchors = reg?.macro_anchors ?? {}
  const macroBlock = reg
    ? `- 宏观周期定位：${reg.label}\n- 风险偏好信号：${reg.risk_appetite}\n- 10Y 美债锚：${anchors.us10y ?? '暂缺'} | 美元 DXY：${anchors.dxy ?? '暂缺'} | VIX：${anchors.vix ?? '暂缺'}\n- 美联储定价：${anchors.fed_pricing ?? '暂缺'}`
    : '（未读取到宏观档案）'

  const statusText = latestState.safetyMode
    ? `⚠️ 触发安全观察模式（100% SHY 避险，已持续 ${latestState.daysInSafety} 天）`
    : `🟢 正常运行模式（60日滚动回撤 ${(latestState.recent60dDd * 100).toFixed(2)}%，距熔断线缓冲 ${(latestState.distanceToKillSwitch * 100).toFixed(2)}%）`

  return `请你参考 GitHub 高星多智能体框架（TradingAgents 与 ai-hedge-fund）的投研委员会架构，将我的【纯数学量化模型输出】与【《股神成长日记》宏观预期差档案】交叉审议（仅做学习与风险研究，不构成投资建议）：

【一、量化系统最新状态 | 美东收盘：${latestState.date}】
- 熔断器状态：${statusText}
- 策略最新目标权重：${weightsStr}
- 各标的量化打分与反波动率控仓明细：
${lines.join('\n')}

【二、《股神成长日记》最新宏观环境】
${macroBlock}

请分别扮演以下 4 位角色依次发言（拒绝客套，直指要害）：
1. 【宏观与多头分析师 Bull Agent】：结合 10Y 美债、美元 DXY 与当前主线动量，解释为什么当前量化模型选出的强势资产具备延续性？
2. 【空头质疑者 Bear Agent】：狠狠挑刺！如果当前股指与 VIX 出现背离或 10Y 美债破 5.0%，当前重仓资产有哪些拥挤交易或利率久期地雷？
3. 【量化风控官 Risk Manager】：评估股/债/金相关性变化（例如高通胀期股债同时下跌导致 TLT 失去对冲作用），如果未来两周突发流动性冲击，哪些点位或指标跌破就证明动量滞后、必须提前减仓？
4. 【基金经理 Fund Manager 总结】：综合量化权重与宏观预期差，给我一份 3 条可执行的模拟盘观察清单与证伪红线记录要点。`
}
