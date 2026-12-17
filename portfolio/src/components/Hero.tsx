import { ArrowDown, MapPin } from 'lucide-react'
import { config } from '../config'
import type { GithubProfile } from '../lib/types'
import { GithubIcon } from './GithubIcon'
import { LinkedinIcon } from './LinkedinIcon'

const secondaryBtn =
  'inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950'

export function Hero({ profile, loading }: { profile: GithubProfile | null; loading: boolean }) {
  const location = config.location || profile?.location
  const initials = config.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  // `||` (not `??`) so an empty name from GitHub also falls back to config.
  const name = profile?.name || config.name
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-brand-400/30 via-sky-300/20 to-fuchsia-300/20 blur-3xl dark:from-brand-600/25 dark:via-sky-500/10 dark:to-fuchsia-500/10"
      />
      <div className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-12 px-5 sm:px-8 md:flex-row md:justify-between">
        <div className="max-w-2xl text-center md:text-left">
          <p className="reveal inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/60 px-3 py-1 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Open to opportunities
          </p>
          <h1 className="reveal mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
            Hi, I'm <span className="bg-gradient-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">{name}</span>
          </h1>
          <p className="reveal mt-3 text-xl font-semibold text-slate-700 sm:text-2xl dark:text-slate-300">{config.role}</p>
          <p className="reveal mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{config.tagline}</p>
          {location && (
            <p className="reveal mt-4 inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <MapPin className="size-4" aria-hidden="true" /> {location}
            </p>
          )}
          <div className="reveal mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
            >
              View projects <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            <a
              href={profile?.html_url ?? `https://github.com/${config.username}`}
              target="_blank"
              rel="noreferrer"
              className={secondaryBtn}
            >
              <GithubIcon /> GitHub
              <span className="sr-only"> (opens in new tab)</span>
            </a>
            {config.linkedin && (
              <a
                href={config.linkedin}
                target="_blank"
                rel="noreferrer"
                className={secondaryBtn}
              >
                <LinkedinIcon /> LinkedIn
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            )}
          </div>
        </div>

        <div className="reveal relative shrink-0">
          <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-brand-500 to-sky-400 opacity-70 blur-md" aria-hidden="true" />
          {profile ? (
            <img
              src={profile.avatar_url}
              alt={`Portrait of ${name}`}
              width={224}
              height={224}
              className="relative size-44 rounded-full border-4 border-white object-cover sm:size-56 dark:border-slate-900"
            />
          ) : loading ? (
            <div className="relative size-44 animate-pulse rounded-full bg-slate-200 sm:size-56 dark:bg-slate-800" />
          ) : (
            <div
              role="img"
              aria-label={`Portrait of ${config.name}`}
              className="relative flex size-44 items-center justify-center rounded-full border-4 border-white bg-gradient-to-tr from-brand-600 to-sky-500 text-5xl font-extrabold text-white sm:size-56 sm:text-6xl dark:border-slate-900"
            >
              {initials}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
