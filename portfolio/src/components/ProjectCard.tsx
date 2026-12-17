import { ExternalLink, Star } from 'lucide-react'
import { languageColor, prettyName, toTime } from '../lib/github'
import type { Project } from '../lib/types'
import { GithubIcon } from './GithubIcon'

const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' })

export function ProjectCard({ project: p, highlight = false }: { project: Project; highlight?: boolean }) {
  const pushed = toTime(p.pushed_at)
  return (
    <article
      className={`reveal group flex h-full flex-col rounded-xl border bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 dark:bg-slate-900 ${
        highlight ? 'border-brand-200 dark:border-brand-600/40' : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{prettyName(p.name)}</h3>
        {p.stargazers_count > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1 text-sm text-slate-500 dark:text-slate-400" title="Stars">
            <Star className="size-4" aria-hidden="true" />
            <span className="sr-only">Stars:</span> {p.stargazers_count}
          </span>
        )}
      </div>
      <p className="mt-2 flex-1 text-slate-600 dark:text-slate-400">{p.displayDescription}</p>

      {p.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <li key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {t}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
        <span className="inline-flex items-center gap-3 text-slate-500 dark:text-slate-400">
          {p.language && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ background: languageColor(p.language) }} aria-hidden="true" />
              {p.language}
            </span>
          )}
          {pushed > 0 && <time dateTime={new Date(pushed).toISOString()}>{dateFmt.format(pushed)}</time>}
        </span>
        <span className="flex items-center gap-1">
          {p.homepage && (
            <a
              href={p.homepage}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
            >
              <ExternalLink className="size-4" aria-hidden="true" /> Live
              <span className="sr-only"> demo of {p.name} (opens in new tab)</span>
            </a>
          )}
          <a
            href={p.html_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <GithubIcon className="size-4" /> Code
            <span className="sr-only"> for {p.name} (opens in new tab)</span>
          </a>
        </span>
      </div>
    </article>
  )
}

export function ProjectCardSkeleton() {
  return (
    <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" aria-hidden="true" />
  )
}
