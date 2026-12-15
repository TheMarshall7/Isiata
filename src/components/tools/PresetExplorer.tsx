'use client'

import { useMemo, useState } from 'react'

type Group = { category: string; names: string[] }

/** Thin, dark scrollbars that stay out of the way. */
const SLIM_SCROLL = '[scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.18)_transparent]'

/**
 * The factory library in one small panel: pick a category, or type to search every sound.
 * It takes a fixed, short height however many presets there are.
 */
export function PresetExplorer({ groups }: { groups: Group[] }) {
  const [category, setCategory] = useState(groups[0]?.category ?? '')
  const [query, setQuery] = useState('')

  const total = useMemo(() => groups.reduce((n, g) => n + g.names.length, 0), [groups])
  const q = query.trim().toLowerCase()

  const shown = useMemo(() => {
    if (q) {
      return groups.flatMap((g) => g.names.filter((n) => n.toLowerCase().includes(q)).map((n) => ({ name: n, category: g.category })))
    }
    const g = groups.find((x) => x.category === category)
    return (g?.names ?? []).map((n) => ({ name: n, category: g?.category ?? '' }))
  }, [groups, category, q])

  return (
    <div className="border border-white/10 bg-white/[0.02]">
      <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2">
        <span className="text-zinc-600">
          <iconify-icon icon="solar:magnifer-linear" width="14" height="14" />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${total} sounds`}
          aria-label="Search factory presets"
          className="w-full bg-transparent text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <div
          className={`flex gap-1 overflow-x-auto p-2 sm:max-h-56 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden sm:border-r sm:border-white/10 ${SLIM_SCROLL} ${
            q ? 'opacity-40' : ''
          }`}
          role="tablist"
          aria-label="Preset categories"
        >
          {groups.map((g) => {
            const on = !q && g.category === category
            return (
              <button
                key={g.category}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setQuery('')
                  setCategory(g.category)
                }}
                className={`flex shrink-0 items-center whitespace-nowrap justify-between gap-3 px-2.5 py-1.5 text-left text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  on ? 'bg-orange-300/10 text-orange-100' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                <span>{g.category}</span>
                <span className="text-[10px] text-zinc-600">{g.names.length}</span>
              </button>
            )
          })}
        </div>

        <ul className={`max-h-56 gap-x-6 overflow-y-auto p-3 text-xs text-zinc-400 sm:columns-2 lg:columns-3 ${SLIM_SCROLL}`}>
          {shown.length ? (
            shown.map((item) => (
              <li key={item.category + item.name} className="break-inside-avoid truncate leading-6">
                {item.name}
                {q ? <span className="ml-2 text-[10px] uppercase tracking-wider text-zinc-600">{item.category}</span> : null}
              </li>
            ))
          ) : (
            <li className="text-zinc-600">No sound matches that.</li>
          )}
        </ul>
      </div>
    </div>
  )
}
