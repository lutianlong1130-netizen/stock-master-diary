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

export interface BriefData {
  meta: BriefMeta
  us_trading_day_label: string
  regime_short: string
  executive_verdict: VerdictItem[]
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

export interface AppBundle {
  generated_at: string
  briefs: BriefData[]
  curriculum: CurriculumData
  tracker: TrackerData
}

export type TabKey = 'brief' | 'radar' | 'academy' | 'archive'
export type ThemeMode = 'light' | 'dark'
