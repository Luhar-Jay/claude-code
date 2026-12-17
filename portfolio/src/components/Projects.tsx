import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { config } from '../config'
import { toTime } from '../lib/github'
import type { Project } from '../lib/types'
import { ProjectCard, ProjectCardSkeleton } from './ProjectCard'
import { Section } from './Section'

type Sort = 'updated' | 'stars' | 'name'

export function Projects({ projects, loading }: { projects: Project[]; loading: boolean }) {
  const [query, setQuery] = useState('')
  const [lang, setLang] = useState('All')
  const [sort, setSort] = useState<Sort>('updated')

  const featured = useMemo(
    () =>
      config.featured
        .map((n) => projects.find((p) => p.name === n))
        .filter((p): p is Project => Boolean(p)),
    [projects],
  )

  const languages = useMemo(
    () => ['All', ...[...new Set(projects.map((p) => p.language).filter((l): l is string => Boolean(l)))].sort()],
    [projects],
  )

  // If the selected language disappears after a data refresh, fall back to "All".
  const activeLang = languages.includes(lang) ? lang : 'All'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects
      .filter((p) => activeLang === 'All' || p.language === activeLang)
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.displayDescription.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      )
      .sort((a, b) => {
        if (sort === 'stars') return b.stargazers_count - a.stargazers_count || a.name.localeCompare(b.name)
        if (sort === 'name') return a.name.localeCompare(b.name)
        return toTime(b.pushed_at) - toTime(a.pushed_at) || a.name.localeCompare(b.name)
      })
  }, [projects, query, activeLang, sort])

  return (
    <Section id="projects" eyebrow="Projects" title="Things I've built">
      {(loading || featured.length > 0) && (
        <>
          <h3 className="reveal text-xl font-semibold text-slate-900 dark:text-white">Featured</h3>
          <div className="mt-6 mb-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }, (_, i) => <ProjectCardSkeleton key={i} />)
              : featured.map((p) => <ProjectCard key={p.id} project={p} highlight />)}
          </div>
        </>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h3 className="reveal text-xl font-semibold text-slate-900 dark:text-white">
          All repositories{' '}
          <span className="text-slate-400" role="status">
            ({filtered.length})
          </span>
        </h3>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects…"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm placeholder:text-slate-400 sm:w-56 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 dark:text-slate-400">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="updated">Recently updated</option>
              <option value="stars">Most stars</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by language">
        {languages.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={activeLang === l}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeLang === l
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }, (_, i) => <ProjectCardSkeleton key={i} />)
          : filtered.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
      {!loading && filtered.length === 0 && (
        <p role="status" className="mt-8 text-center text-slate-500 dark:text-slate-400">No projects match your search.</p>
      )}
    </Section>
  )
}
