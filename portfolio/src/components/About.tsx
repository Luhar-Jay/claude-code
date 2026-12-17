import { config } from '../config'
import type { GithubProfile, Project } from '../lib/types'
import { Section } from './Section'

export function About({ profile, projects }: { profile: GithubProfile | null; projects: Project[] }) {
  const languages = new Set(projects.map((p) => p.language).filter(Boolean))
  const stars = projects.reduce((n, p) => n + p.stargazers_count, 0)
  const since = profile ? new Date(profile.created_at).getFullYear() : null

  const stats = [
    { label: 'Public repos', value: profile?.public_repos ?? projects.length },
    { label: 'Languages', value: languages.size },
    { label: 'Total stars', value: stars },
    { label: 'On GitHub since', value: since ?? '—' },
  ]

  return (
    <Section id="about" eyebrow="About" title="A bit about me">
      <div className="grid gap-12 md:grid-cols-5">
        <div className="space-y-4 text-lg leading-relaxed text-slate-600 md:col-span-3 dark:text-slate-400">
          {config.about.map((p) => (
            <p key={p} className="reveal">
              {p}
            </p>
          ))}
        </div>
        <dl className="grid grid-cols-2 gap-4 md:col-span-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="reveal rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <dt className="text-sm text-slate-500 dark:text-slate-400">{s.label}</dt>
              <dd className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}
