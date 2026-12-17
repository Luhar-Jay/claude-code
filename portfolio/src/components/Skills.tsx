import { config } from '../config'
import { languageColor } from '../lib/github'
import type { Project } from '../lib/types'
import { Section } from './Section'

export function Skills({ projects }: { projects: Project[] }) {
  const counts = new Map<string, number>()
  for (const p of projects) if (p.language) counts.set(p.language, (counts.get(p.language) ?? 0) + 1)
  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  const langs = [...counts.entries()].sort((a, b) => b[1] - a[1])

  return (
    <Section id="skills" eyebrow="Skills" title="What I work with" className="bg-slate-50 dark:bg-slate-900/40">
      <div className="grid gap-6 md:grid-cols-3">
        {Object.entries(config.skills).map(([group, items]) => (
          <div key={group} className="reveal rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-semibold text-slate-900 dark:text-white">{group}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {items.map((s) => (
                <li
                  key={s}
                  className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-600/15 dark:text-brand-400"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {total > 0 && (
        <div className="reveal mt-10 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold text-slate-900 dark:text-white">Languages across my repos</h3>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="img" aria-label={langs.map(([l, c]) => `${l} ${Math.round((c / total) * 100)}%`).join(', ')}>
            {langs.map(([l, c]) => (
              <span key={l} style={{ width: `${(c / total) * 100}%`, background: languageColor(l) }} />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            {langs.map(([l, c]) => (
              <li key={l} className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: languageColor(l) }} aria-hidden="true" />
                <span className="font-medium text-slate-800 dark:text-slate-200">{l}</span>
                {Math.round((c / total) * 100)}%
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
