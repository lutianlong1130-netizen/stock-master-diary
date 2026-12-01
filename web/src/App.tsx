import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Archive,
  BookOpen,
  Compass,
  Cpu,
  GraduationCap,
  Lock,
  Moon,
  Newspaper,
  Sun,
  Unlock,
} from 'lucide-react'
import rawBundle from './data/generated/bundle.json'
import { AppBundle, TabKey, ThemeMode } from './types'
import { GlossaryProvider, useGlossary } from './components/GlossaryContext'
import { GlossaryOverlay } from './components/GlossaryDrawer'
import { BriefView } from './components/BriefView'
import { RadarView } from './components/RadarView'
import { QuantView } from './components/QuantView'
import { AcademyView } from './components/AcademyView'
import { ArchiveView } from './components/ArchiveView'

const bundle = rawBundle as unknown as AppBundle

const TABS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'brief', label: '早报', icon: Newspaper },
  { key: 'radar', label: '轮动', icon: Compass },
  { key: 'quant', label: '量化', icon: Cpu },
  { key: 'academy', label: '学院', icon: GraduationCap },
  { key: 'archive', label: '归档', icon: Archive },
]

function ShellContent({
  theme,
  toggleTheme,
  activeTab,
  setActiveTab,
  selectedDate,
  setSelectedDate,
  selectedLessonId,
  setSelectedLessonId,
  onJumpToLesson,
  onOpenPinModal,
  hasPin,
}: {
  theme: ThemeMode
  toggleTheme: () => void
  activeTab: TabKey
  setActiveTab: (t: TabKey) => void
  selectedDate: string
  setSelectedDate: (d: string) => void
  selectedLessonId: string
  setSelectedLessonId: (id: string) => void
  onJumpToLesson: (id: string) => void
  onOpenPinModal: () => void
  hasPin: boolean
}) {
  const { setDrawerOpen } = useGlossary()
  const briefs = bundle.briefs
  const briefsAsc = useMemo(() => [...briefs].reverse(), [briefs])

  const currentBrief = useMemo(
    () => briefs.find((b) => b.meta.local_date === selectedDate) ?? briefs[0],
    [briefs, selectedDate]
  )

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Frosted Glass Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl no-print"
        style={{
          background: 'var(--bg-glass)',
          borderColor: 'var(--surface-border)',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            onClick={() => setActiveTab('brief')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center font-serif-editorial font-bold text-sm text-[#E6CFA0] shadow-md"
              style={{ background: 'linear-gradient(135deg, #0F243E, #1D3E68)' }}
            >
              股
            </div>
            <div className="leading-tight">
              <div className="font-serif-editorial text-sm sm:text-base font-bold tracking-tight" style={{ color: 'var(--ink-navy)' }}>
                股神成长日记
              </div>
              <div className="text-[10px] tracking-widest uppercase hidden sm:block" style={{ color: 'var(--gold)' }}>
                CIO Macro &amp; Alpha Journal
              </div>
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav
            className="hidden md:flex items-center gap-1 rounded-2xl p-1"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)' }}
          >
            {TABS.map((t) => {
              const Icon = t.icon
              const active = activeTab === t.key
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className="relative px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  style={{ color: active ? 'var(--ink-navy)' : 'var(--ink-muted)' }}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl shadow-sm"
                      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--surface-border)' }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
              style={{
                background: 'var(--gold-soft)',
                color: 'var(--gold)',
                border: '1px solid var(--gold-border)',
              }}
              title="打开买方专业名词速查词典"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">词典</span>
            </button>

            <button
              onClick={onOpenPinModal}
              className="rounded-xl p-2 transition cursor-pointer"
              style={{ background: 'var(--bg-subtle)', color: hasPin ? 'var(--gold)' : 'var(--ink-muted)' }}
              title={hasPin ? '隐私口令锁已启用（点击管理）' : '设置轻量本地隐私口令锁'}
            >
              {hasPin ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleTheme}
              className="rounded-xl p-2 transition cursor-pointer"
              style={{ background: 'var(--bg-subtle)', color: 'var(--ink-navy)' }}
              title={theme === 'light' ? '切换量化暗黑终端模式' : '切换顶刊杂志浅色模式'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Global Date Timeline Strip (visible in Brief & Radar) */}
        {(activeTab === 'brief' || activeTab === 'radar') && (
          <div className="border-t" style={{ borderColor: 'var(--surface-border)' }}>
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-semibold shrink-0" style={{ color: 'var(--ink-muted)' }}>
                历史早报：
              </span>
              {briefs.map((b, i) => {
                const active = b.meta.local_date === selectedDate
                return (
                  <button
                    key={b.meta.local_date}
                    onClick={() => {
                      setSelectedDate(b.meta.local_date)
                      if (b.daily_lesson?.lesson_id) {
                        setSelectedLessonId(b.daily_lesson.lesson_id)
                      }
                    }}
                    className="shrink-0 rounded-full px-3 py-1 font-mono-num text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                    style={{
                      background: active ? 'var(--ink-navy)' : 'var(--bg-subtle)',
                      color: active ? 'var(--bg)' : 'var(--ink-muted)',
                    }}
                  >
                    {i === 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    )}
                    <span className="sm:hidden">{b.meta.local_date.slice(5)}</span>
                    <span className="hidden sm:inline">{b.meta.local_date}</span>
                    {i === 0 ? ' · 最新' : ''}
                  </button>
                )
              })}
              <span className="ml-auto hidden sm:inline text-[11px] shrink-0" style={{ color: 'var(--ink-muted)' }}>
                💡 正文带金色虚线的专业名词均可点击查看大白话解释
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        <motion.div
          key={`${activeTab}-${selectedDate}`}
          initial={{ opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        >
          {activeTab === 'brief' && currentBrief && <BriefView brief={currentBrief} />}
          {activeTab === 'radar' && currentBrief && (
            <RadarView brief={currentBrief} allBriefsAsc={briefsAsc} />
          )}
          {activeTab === 'quant' && (
            <QuantView
              quant={bundle.quant}
              prices={bundle.quant_prices}
              latestBrief={briefs[0]}
              tracker={bundle.tracker}
              onJumpToLesson={onJumpToLesson}
            />
          )}
          {activeTab === 'academy' && (
            <AcademyView
              briefs={briefs}
              curriculum={bundle.curriculum}
              selectedLessonId={selectedLessonId}
              onSelectLesson={setSelectedLessonId}
            />
          )}
          {activeTab === 'archive' && (
            <ArchiveView
              briefs={briefs}
              tracker={bundle.tracker}
              onSelectDateAndGoBrief={(d) => {
                setSelectedDate(d)
                setActiveTab('brief')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          )}
        </motion.div>
      </main>

      {/* Mobile Native-Style Frosted Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-xl px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] no-print"
        style={{
          background: 'var(--bg-glass)',
          borderColor: 'var(--surface-border)',
        }}
      >
        <div className="grid grid-cols-5 gap-1">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = activeTab === t.key
            return (
              <button
                key={t.key}
                onClick={() => {
                  setActiveTab(t.key)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="relative flex flex-col items-center justify-center py-1.5 rounded-xl transition cursor-pointer"
                style={{ color: active ? 'var(--gold)' : 'var(--ink-muted)' }}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-bg"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: 'var(--gold-soft)' }}
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" />
                <span className="text-[11px] font-bold mt-0.5 relative z-10">{t.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <GlossaryOverlay />
    </div>
  )
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('apex-theme')
    return saved === 'dark' ? 'dark' : 'light'
  })
  const [activeTab, setActiveTab] = useState<TabKey>('brief')
  const [selectedDate, setSelectedDate] = useState<string>(
    bundle.briefs[0]?.meta.local_date ?? ''
  )
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    bundle.briefs[0]?.daily_lesson?.lesson_id ?? 'L03'
  )

  // Optional Lightweight Privacy PIN Lock
  const [storedPin, setStoredPin] = useState<string>(
    () => localStorage.getItem('apex-pin') ?? ''
  )
  const [locked, setLocked] = useState<boolean>(() => Boolean(localStorage.getItem('apex-pin')))
  const [pinInput, setPinInput] = useState('')
  const [pinModalOpen, setPinModalOpen] = useState(false)
  const [newPin, setNewPin] = useState('')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('apex-theme', theme)
  }, [theme])

  const handleJumpToLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId)
    setActiveTab('academy')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (locked && storedPin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="editorial-card rounded-3xl p-7 w-full max-w-sm text-center space-y-4"
        >
          <div className="mx-auto w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif-editorial text-xl font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
              股神成长日记 · 私人终端
            </h2>
            <p className="text-xs mt-1 m-0" style={{ color: 'var(--ink-muted)' }}>
              请输入 4 位访问口令解锁早报
            </p>
          </div>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pinInput}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '')
              setPinInput(v)
              if (v === storedPin) {
                setLocked(false)
                setPinInput('')
              }
            }}
            placeholder="••••"
            className="w-full text-center font-mono-num tracking-[0.8em] text-2xl py-3 rounded-2xl outline-none"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)', color: 'var(--ink)' }}
          />
        </motion.div>
      </div>
    )
  }

  return (
    <GlossaryProvider onJumpToLesson={handleJumpToLesson}>
      <ShellContent
        theme={theme}
        toggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedLessonId={selectedLessonId}
        setSelectedLessonId={setSelectedLessonId}
        onJumpToLesson={handleJumpToLesson}
        onOpenPinModal={() => {
          setNewPin(storedPin)
          setPinModalOpen(true)
        }}
        hasPin={Boolean(storedPin)}
      />

      {/* PIN Settings Modal */}
      <AnimatePresence>
        {pinModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPinModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="editorial-card rounded-2xl p-5 w-full max-w-sm space-y-3.5"
              style={{ background: 'var(--bg-elevated)' }}
            >
              <h3 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                本机隐私口令锁（可选）
              </h3>
              <p className="text-xs m-0" style={{ color: 'var(--ink-muted)' }}>
                设置 4 位数字口令后，下次打开网页需输入口令；留空即可关闭。
              </p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="输入 4 位数字（留空关闭）"
                className="w-full font-mono-num text-center text-lg py-2.5 rounded-xl outline-none"
                style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)', color: 'var(--ink)' }}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setPinModalOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (newPin.length === 4) {
                      localStorage.setItem('apex-pin', newPin)
                      setStoredPin(newPin)
                    } else {
                      localStorage.removeItem('apex-pin')
                      setStoredPin('')
                    }
                    setPinModalOpen(false)
                  }}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  style={{ background: 'var(--gold)' }}
                >
                  保存设置
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlossaryProvider>
  )
}
