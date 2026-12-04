import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  Compass,
  Eye,
  GraduationCap,
  HelpCircle,
  Lock,
  Sparkles,
} from 'lucide-react'
import { BriefData, Chart4Concept, CurriculumData, DailyLesson } from '../types'
import { QUANT_LESSONS } from '../data/quantLessons'
import { ARCHIVED_LESSONS } from '../data/archivedLessons'
import { GlossaryText } from './GlossaryText'
import {
  GenericConceptCompare,
  LessonSandboxDispatcher,
  OptionPayoffLab,
} from './InteractiveLabs'

interface AcademyViewProps {
  briefs: BriefData[]
  curriculum: CurriculumData
  selectedLessonId: string
  onSelectLesson: (id: string) => void
}

interface UnlockedLessonRecord {
  id: string
  badge: string
  dateLabel: string
  lesson: DailyLesson
  conceptCompare?: Chart4Concept
  showConceptCompare: boolean
}

export const AcademyView: React.FC<AcademyViewProps> = ({
  briefs,
  curriculum,
  selectedLessonId,
  onSelectLesson,
}) => {
  const [quizRevealed, setQuizRevealed] = useState(false)
  const [showOptionPreview, setShowOptionPreview] = useState(false)

  const unlockedMap = useMemo(() => {
    const map = new Map<string, UnlockedLessonRecord>()
    for (const [lid, entry] of Object.entries(ARCHIVED_LESSONS)) {
      map.set(lid, {
        id: lid,
        badge: entry.badge,
        dateLabel: entry.dateLabel,
        lesson: entry.lesson,
        conceptCompare: entry.conceptCompare,
        showConceptCompare: true,
      })
    }
    for (const b of briefs) {
      if (b.daily_lesson?.lesson_id) {
        const lid = b.daily_lesson.lesson_id
        map.set(lid, {
          id: lid,
          badge: `${lid} · ${b.meta.local_date.slice(5)}`,
          dateLabel: b.meta.us_date,
          lesson: b.daily_lesson,
          conceptCompare: b.chart4_concept,
          showConceptCompare: ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07'].includes(lid),
        })
      }
    }
    for (const [lid, qEntry] of Object.entries(QUANT_LESSONS)) {
      map.set(lid, {
        id: lid,
        badge: `${lid} · 量化`,
        dateLabel: '2015–2026 实盘数据',
        lesson: qEntry.lesson,
        conceptCompare: qEntry.conceptCompare,
        showConceptCompare: true,
      })
    }
    return map
  }, [briefs])

  const allLessonsFlat = useMemo(
    () =>
      curriculum.modules.flatMap((m) =>
        m.lessons.map((l) => ({ ...l, moduleName: m.name, moduleId: m.id }))
      ),
    [curriculum]
  )

  const activeRecord = unlockedMap.get(selectedLessonId)
  const activeSyllabus =
    allLessonsFlat.find((l) => l.id === selectedLessonId) ?? allLessonsFlat[0]

  const completedCount = unlockedMap.size
  const totalCount = allLessonsFlat.length || 35
  const progressPct = Math.round((completedCount / totalCount) * 100)

  const handleSelect = (id: string) => {
    setQuizRevealed(false)
    setShowOptionPreview(false)
    onSelectLesson(id)
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Progress Masthead */}
      <section
        className="rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden"
        style={{ background: 'var(--hero-bg)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#E0B45A]" />
            <span className="text-xs font-bold tracking-wider uppercase text-[#E6CFA0]">
              Institutional Investor Academy · 永不重复系统进阶
            </span>
          </div>
          <span className="font-mono-num text-xs font-bold bg-white/12 px-3 py-1 rounded-full">
            已解锁 {completedCount} / {totalCount} 课（{progressPct}%）
          </span>
        </div>

        <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold m-0 mb-3 text-white">
          {activeRecord?.lesson.title ?? activeSyllabus?.title}
        </h2>

        <div className="h-2 rounded-full bg-white/15 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #E0B45A, #F6DFA8)' }}
          />
        </div>

        {/* Unlocked Lesson Quick Switcher */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {Array.from(unlockedMap.entries())
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([lid, rec]) => {
              const active = lid === selectedLessonId
              return (
                <button
                  key={lid}
                  onClick={() => handleSelect(lid)}
                  className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                  style={{
                    background: active ? '#E0B45A' : 'rgba(255,255,255,0.1)',
                    color: active ? '#0F243E' : '#F8FAFC',
                  }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {rec.badge}
                </button>
              )
            })}
          <button
            onClick={() => setShowOptionPreview((v) => !v)}
            className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer border border-white/25 text-white/90 hover:bg-white/10"
          >
            {showOptionPreview ? '返回当前课沙盘' : '✨ 抢先试玩：期权盈亏沙盘'}
          </button>
        </div>
      </section>

      {/* Interactive Mechanism Sandbox */}
      {showOptionPreview ? (
        <OptionPayoffLab />
      ) : (
        <LessonSandboxDispatcher
          lessonId={selectedLessonId}
          fallbackConcept={activeRecord?.conceptCompare}
        />
      )}

      {/* Active Unlocked Lesson Deep Dive */}
      {activeRecord ? (
        <div className="space-y-4">
          {activeRecord.showConceptCompare && activeRecord.conceptCompare && (
            <GenericConceptCompare concept={activeRecord.conceptCompare} />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="editorial-card rounded-2xl p-4">
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--gold)' }}>
                ① 底层机制与巨鳄视角拆解
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed m-0">
                <GlossaryText text={activeRecord.lesson.concept} />
              </p>
            </div>

            <div className="editorial-card rounded-2xl p-4">
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--bull)' }}>
                ② 结合真实行情的实战映射（{activeRecord.dateLabel}）
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed m-0">
                <GlossaryText text={activeRecord.lesson.live_mapping} />
              </p>
            </div>

            <div className="editorial-card rounded-2xl p-4">
              <div className="text-xs font-bold mb-2 flex items-center gap-1" style={{ color: 'var(--info)' }}>
                <Compass className="w-3.5 h-3.5" />
                ③ 实操纪律与操作路径
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed m-0">
                <GlossaryText text={activeRecord.lesson.moomoo_guide} />
              </p>
            </div>
          </div>

          {/* Interactive 10s Flip Quiz Card */}
          <motion.div
            layout
            className="rounded-2xl p-5 space-y-3"
            style={{
              background: 'var(--gold-soft)',
              border: '1.5px solid var(--gold-border)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--gold)' }}>
                    10 秒买方自测思考题
                  </div>
                  <p className="text-sm font-bold leading-relaxed m-0" style={{ color: 'var(--ink-navy)' }}>
                    <GlossaryText text={activeRecord.lesson.quiz} />
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setQuizRevealed((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:opacity-90 cursor-pointer"
              style={{ background: 'var(--gold)' }}
            >
              <Eye className="w-3.5 h-3.5" />
              {quizRevealed ? '收起巨鳄参考思路' : '点击翻牌 · 揭晓买方参考思路'}
            </button>

            <AnimatePresence>
              {quizRevealed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className="mt-2 rounded-xl p-3.5 text-xs sm:text-[13px] leading-relaxed"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--surface-border)' }}
                  >
                    <span className="font-bold mr-1" style={{ color: 'var(--bull)' }}>
                      ✓ 参考思路：
                    </span>
                    <GlossaryText text={activeRecord.lesson.quiz_hint} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      ) : (
        <div className="editorial-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--gold)' }}>
            <Sparkles className="w-4 h-4" />
            待解锁课程大纲预览 · {activeSyllabus?.id}
          </div>
          <h3 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
            {activeSyllabus?.title}
          </h3>
          <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--ink-muted)' }}>
            <strong>核心聚焦：</strong>
            {activeSyllabus?.focus}
          </p>
          <p className="text-xs m-0" style={{ color: 'var(--info)' }}>
            <strong>moomoo 实操路径：</strong>
            {activeSyllabus?.moomoo_path}
          </p>
        </div>
      )}

      {/* Full 7-Module / 35-Lesson Roadmap */}
      <section className="space-y-3">
        <h3 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
          {totalCount} 课系统化买方与量化课程地图
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {curriculum.modules.map((mod) => (
            <div key={mod.id} className="editorial-card rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                {mod.name}
              </div>
              <div className="space-y-1.5">
                {mod.lessons.map((l) => {
                  const unlocked = unlockedMap.has(l.id)
                  const isCurrent = l.id === selectedLessonId
                  return (
                    <button
                      key={l.id}
                      onClick={() => handleSelect(l.id)}
                      className="w-full text-left rounded-xl px-3 py-2 flex items-center justify-between gap-2 transition cursor-pointer"
                      style={{
                        background: isCurrent
                          ? 'var(--gold-soft)'
                          : unlocked
                            ? 'var(--bull-soft)'
                            : 'var(--bg-subtle)',
                        border: `1px solid ${isCurrent ? 'var(--gold-border)' : 'transparent'}`,
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {unlocked ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--bull)' }} />
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                        )}
                        <span className="font-mono-num text-[11px] font-bold shrink-0" style={{ color: 'var(--ink-muted)' }}>
                          {l.id}
                        </span>
                        <span className="text-xs font-medium truncate" style={{ color: 'var(--ink)' }}>
                          {l.title}
                        </span>
                      </div>
                      {unlocked && (
                        <span className="text-[10px] font-bold shrink-0" style={{ color: 'var(--bull)' }}>
                          已解锁
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
