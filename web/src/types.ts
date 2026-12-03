export interface BriefMeta {
  local_date: string
  us_date: string
  doc_title: string
  headline: string
  index_line: string
  regime_label: string
  risk_appetite: string
}

export interface VerdictItem {
  title: string
  body: string
}

export interface EquityBarItem {
  name: string
  value: string
  pct: number
  pct_label: string
}

export interface MacroCardItem {
  name: string
  value: string
  change: string
  tone: 'up' | 'down' | 'warn' | 'info' | string
  note: string
}

export interface CrossAssetRow {
  metric: string
  close: string
  change: string
  cls: 'pos' | 'neg' | 'warn' | string
  signal: string
}

export interface MajorEvent {
  category: string
  title: string
  fact: string
  pricing: string
  bull_case: string
  bear_case: string
  instruments: string
}

export interface BarItem {
  name: string
  pct: number
  pct_label: string
}

export interface RrgTheme {
  name: string
  status: string
  rs_x: number
  rs_y: number
  prev_x: number
  prev_y: number
}

export interface StageLeader {
  ticker: string
  theme: string
  price: string
  change: string
  cls: 'pos' | 'neg' | 'warn' | string
  status: string
  status_cls: string
  entry_date: string
  bull_trigger: string
  invalidation: string
}

export interface KeyTrack {
  name: string
  summary: string
}

export interface WallStreetView {
  house: string
  view: string
}

export interface CatalystItem {
  when: string
  event: string
  impact: string
}

export interface ConceptBar {
  label: string
  score: number
  value: string
  tone: string
}

export interface Chart4Concept {
  title: string
  subtitle: string
  left_panel: {
    heading: string
    caption: string
    bars: ConceptBar[]
  }
  right_panel: {
    heading: string
    caption: string
    bars: ConceptBar[]
  }
  takeaway: string
}

export interface DailyLesson {
  module_name: string
  lesson_id: string
  lesson_num: number
  total_lessons: number
  title: string
  concept: string
  live_mapping: string
  moomoo_guide: string
  quiz: string
  quiz_hint: string
}

export interface OpenForecastFuture {
  name: string
  value: string
  change: string
  cls: 'pos' | 'neg' | 'warn' | string
}

export interface OpenForecastDriver {
  title: string
  impact: 'bull' | 'bear' | 'neutral' | string
  detail: string
}

export interface OpenForecastScenario {
  label: string
  tone: 'base' | 'bull' | 'bear' | string
  probability: string
  path: string
  watch_trigger: string
}

export interface OpenForecastWatch {
  ticker: string
  bias: 'bull' | 'bear' | 'watch' | string
  catalyst: string
  key_level: string
}

export interface OpenForecast {
  session_label: string
  headline_bias: string
  bias_tone: 'bull' | 'bear' | 'neutral' | string
  confidence: string
  summary: string
  futures_snapshot: OpenForecastFuture[]
  news_drivers: OpenForecastDriver[]
  scenarios: OpenForecastScenario[]
  open_watchlist: OpenForecastWatch[]
  risk_note: string
}

export interface BriefData {
  meta: BriefMeta
  us_trading_day_label: string
  regime_short: string
  executive_verdict: VerdictItem[]
  open_forecast?: OpenForecast
  chart1_equities: EquityBarItem[]
  chart1_macros: MacroCardItem[]
  cross_asset_table: CrossAssetRow[]
  major_events: MajorEvent[]
  chart2_sectors: BarItem[]
  chart2_stocks: BarItem[]
  chart3_themes: RrgTheme[]
  stage_leaders: StageLeader[]
  key_tracks: KeyTrack[]
  wall_street: {
    bulls: WallStreetView[]
    bears: WallStreetView[]
    synthesis: string
  }
  catalysts: CatalystItem[]
  chart4_concept: Chart4Concept
  daily_lesson: DailyLesson
}

export interface CurriculumLesson {
  id: string
  title: string
  focus: string
  moomoo_path: string
}

export interface CurriculumModule {
  id: string
  name: string
  lessons: CurriculumLesson[]
}

export interface CurriculumData {
  version: string
  current_lesson_index: number
  completed_lessons: Array<{ id: string; date: string; title: string }>
  modules: CurriculumModule[]
}

export interface TrackerHistory {
  date: string
  us_trading_day: string
  spx: number
  spx_chg: string
  us10y: string
  vix: number
  top_sector: string
  regime: string
}

export interface TrackerData {
  last_updated: string
  last_us_trading_day: string
  current_regime: {
    label: string
    risk_appetite: string
    macro_anchors: Record<string, string>
  }
  history: TrackerHistory[]
}

export interface QuantPricesData {
  generated_at: string
  start_date: string
  end_date: string
  tickers: string[]
  dates: string[]
  prices: Record<string, number[]>
}

export interface QuantMetrics {
  total_return: number
  cagr: number
  ann_vol: number
  sharpe: number
  sortino: number
  max_dd: number
  calmar: number
  monthly_win_rate: number
  ann_turnover: number
}

export interface QuantHeatmapCell {
  long_mom: number
  short_mom: number
  kill_switch_dd: number
  sharpe: number
  cagr: number
  max_dd: number
  calmar: number
  kill_switch_triggers: number
}

export interface QuantSignalAsset {
  ticker: string
  price: number
  mom_3m: number
  mom_6m: number
  mom_score: number
  ann_vol: number
  target_weight: number
  selected: boolean
  reason: string
}

export interface QuantKillSwitchEvent {
  trigger_date: string
  recent_dd: number
  exit_date: string | null
  days_in_safety?: number
}

export interface QuantSnapshotData {
  generated_at: string
  data_range: {
    fetch_start: string
    backtest_start: string
    end_date: string
    total_fetch_days: number
    backtest_days: number
  }
  default_config: {
    risky_tickers: string[]
    safe_ticker: string
    top_k: number
    short_mom: number
    long_mom: number
    vol_window: number
    target_vol: number
    kill_switch_dd: number
    cooldown_days: number
    fee_rate: number
    use_kill_switch: boolean
  }
  summary_metrics: {
    strategy: QuantMetrics
    no_kill_switch: QuantMetrics
    spy_benchmark: QuantMetrics
  }
  kill_switch_stats: {
    triggers: number
    safety_days: number
    safety_ratio: number
    events: QuantKillSwitchEvent[]
  }
  oos_validation: {
    split_date: string
    in_sample: {
      range: string
      strategy: QuantMetrics
      spy: QuantMetrics
    }
    out_of_sample: {
      range: string
      strategy: QuantMetrics
      spy: QuantMetrics
    }
  }
  heatmap: {
    long_mom_grid: number[]
    ks_dd_grid: number[]
    cells: QuantHeatmapCell[]
  }
  latest_signal: {
    date: string
    safety_mode: boolean
    days_in_safety: number
    recent_60d_dd: number
    distance_to_kill_switch: number
    spy_close: number
    spy_sma50: number
    spy_mom20: number
    next_day_weights: Record<string, number>
    assets: QuantSignalAsset[]
  }
  series: {
    dates: string[]
    tickers: string[]
    equity: number[]
    no_ks_equity: number[]
    benchmark: number[]
    drawdown: number[]
    benchmark_drawdown: number[]
    safety_mode: boolean[]
    weights: number[][]
  }
  ai_committee_prompt: string
}

export interface AppBundle {
  generated_at: string
  briefs: BriefData[]
  curriculum: CurriculumData
  tracker: TrackerData
  quant?: QuantSnapshotData | null
  quant_prices?: QuantPricesData | null
}

export type TabKey = 'brief' | 'radar' | 'quant' | 'academy' | 'archive'
export type ThemeMode = 'light' | 'dark'
