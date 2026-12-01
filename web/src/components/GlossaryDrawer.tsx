import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, GraduationCap, Search, Sparkles, X } from 'lucide-react'
import { GLOSSARY_ENTRIES } from '../data/glossary'
import { useGlossary } from './GlossaryContext'

export const GlossaryOverlay: React.FC = () => {
  const { activeTerm, closeTerm, isDrawerOpen, setDrawerOpen, openTerm, onJumpToLesson } =
    useGlossary()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<string>('全部')

  const categories = ['全部', '量化策略', '宏观利率', '波动与衍生品', '交易策略', '科技与算力', '财务估值']

  const filtered = useMemo(() => {
    return GLOSSARY_ENTRIES.filter((item) => {
      const matchCat = cat === '全部' || item.category === cat
      const q = query.trim().toLowerCase()
      const matchQ =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.plain.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q))
      return matchCat && matchQ
    })
  }, [query, cat])

  return (
    <>
      {/* Term Popover / Mobile Bottom Sheet */}
      <AnimatePresence>
        {activeTerm && (
          <motion.div
            key="glossary-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeTerm}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 no-print"
          >
            <motion.div
              key={activeTerm.id}
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 28, scale: 0.97 }}
              transition={{ type: 'spring', damping: 28, stiffness: 360 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl editorial-card p-5 sm:p-6 shadow-2xl"
              style={{
                background: 'var(--bg-elevated)',
                borderColor: 'var(--gold-border)',
                boxShadow: 'var(--shadow-float)',
              }}
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full sm:hidden" style={{ background: 'var(--surface-border-strong)' }} />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                    >
                      <Sparkles className="w-3 h-3" />
                      {activeTerm.category}
                    </span>
                    <span className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {activeTerm.en}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-tight" style={{ color: 'var(--ink-navy)' }}>
                    {activeTerm.term}
                  </h3>
                </div>
                <button
                  onClick={closeTerm}
                  className="rounded-full p-1.5 transition hover:opacity-75"
                  style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                  aria-label="关闭解释卡片"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div
                  className="rounded-xl p-3.5"
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--surface-border)' }}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--gold)' }}>
                    一句大白话
                  </div>
                  <p className="text-sm leading-relaxed m-0">{activeTerm.plain}</p>
                </div>

                <div
                  className="rounded-xl p-3.5"
                  style={{ background: 'var(--info-soft)', border: '1px solid var(--surface-border)' }}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--info)' }}>
                    买方实战含义
                  </div>
                  <p className="text-sm leading-relaxed m-0">{activeTerm.buySide}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                {activeTerm.lessonId && onJumpToLesson ? (
                  <button
                    onClick={() => {
                      const lid = activeTerm.lessonId!
                      closeTerm()
                      onJumpToLesson(lid)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
                    style={{ background: 'var(--gold)' }}
                  >
                    <GraduationCap className="w-4 h-4" />
                    直达学院 {activeTerm.lessonId} 机制动画沙盘
                  </button>
                ) : (
                  <span />
                )}
                <button
                  onClick={() => {
                    closeTerm()
                    setDrawerOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer"
                  style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  浏览全部术语词典
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Dictionary Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm no-print"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-md flex flex-col p-5 shadow-2xl"
              style={{
                background: 'var(--bg)',
                borderLeft: '1px solid var(--surface-border)',
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--surface-border)' }}>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" style={{ color: 'var(--gold)' }} />
                  <div>
                    <h3 className="text-base font-bold m-0" style={{ color: 'var(--ink-navy)' }}>
                      买方专业名词速查词典
                    </h3>
                    <p className="text-[11px] m-0" style={{ color: 'var(--ink-muted)' }}>
                      正文带金色微虚线的术语均可直接点击解释
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-full p-2 cursor-pointer"
                  style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索 VIX、久期、ASIC、配对交易..."
                  className="w-full rounded-xl pl-9 pr-3 py-2 text-sm outline-none"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--surface-border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div className="mt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className="shrink-0 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer"
                    style={{
                      background: cat === c ? 'var(--gold)' : 'var(--bg-subtle)',
                      color: cat === c ? '#FFFFFF' : 'var(--ink-muted)',
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1">
                {filtered.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setDrawerOpen(false)
                      openTerm(item)
                    }}
                    className="w-full text-left rounded-xl p-3.5 transition hover:translate-x-0.5 cursor-pointer editorial-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold" style={{ color: 'var(--ink-navy)' }}>
                        {item.term}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs line-clamp-2 m-0" style={{ color: 'var(--ink-muted)' }}>
                      {item.plain}
                    </p>
                  </button>
                ))}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
