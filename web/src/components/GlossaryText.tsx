import React, { useMemo } from 'react'
import { GLOSSARY_ENTRIES, GlossaryEntry } from '../data/glossary'
import { useGlossary } from './GlossaryContext'

interface MatchRule {
  alias: string
  entry: GlossaryEntry
}

const SORTED_RULES: MatchRule[] = GLOSSARY_ENTRIES.flatMap((entry) =>
  entry.aliases.map((alias) => ({ alias, entry }))
).sort((a, b) => b.alias.length - a.alias.length)

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const COMBINED_REGEX = new RegExp(
  `(${SORTED_RULES.map((r) => escapeRegExp(r.alias)).join('|')})`,
  'g'
)

const ALIAS_MAP = new Map<string, GlossaryEntry>(
  SORTED_RULES.map((r) => [r.alias, r.entry])
)

export const GlossaryText: React.FC<{ text: string; className?: string }> = ({
  text,
  className,
}) => {
  const { openTerm } = useGlossary()

  const parts = useMemo(() => {
    if (!text) return []
    const seen = new Set<string>()
    const tokens = text.split(COMBINED_REGEX)
    return tokens.map((token, idx) => {
      const entry = ALIAS_MAP.get(token)
      if (entry && !seen.has(entry.id)) {
        seen.add(entry.id)
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              openTerm(entry)
            }}
            className="glossary-term text-left"
            title={`点击查看「${entry.term}」专业解释`}
          >
            {token}
          </button>
        )
      }
      return <React.Fragment key={idx}>{token}</React.Fragment>
    })
  }, [text, openTerm])

  return <span className={className}>{parts}</span>
}
