import { config } from '../config'
import { fallbackProfile, fallbackRepos } from '../data/fallback'
import type { GithubProfile, GithubRepo, Project } from './types'

const API = 'https://api.github.com'
const USER = encodeURIComponent(config.username)
const CACHE_KEY = `gh-cache:${config.username}`
const CACHE_TTL = 30 * 60 * 1000 // 30 minutes
const REQUEST_TIMEOUT = 8000

interface CacheEntry {
  at: number
  profile: GithubProfile
  repos: GithubRepo[]
}

export interface GithubData {
  profile: GithubProfile
  repos: GithubRepo[]
  source: 'live' | 'cache' | 'fallback'
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/vnd.github+json' } })
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${url}`)
  return res.json() as Promise<T>
}

/** Returns a structurally valid cache entry (fresh or stale), or null. */
function readCache(): (CacheEntry & { fresh: boolean }) | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const entry = JSON.parse(raw) as Partial<CacheEntry> | null
    if (typeof entry?.at !== 'number' || !entry.profile || !Array.isArray(entry.repos)) return null
    return { ...(entry as CacheEntry), fresh: Date.now() - entry.at < CACHE_TTL }
  } catch {
    return null
  }
}

export async function fetchGithubData(signal?: AbortSignal): Promise<GithubData> {
  const cached = readCache()
  if (cached?.fresh) return { profile: cached.profile, repos: cached.repos, source: 'cache' }

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  try {
    // Single page (max 100 repos) is enough for this portfolio.
    const [profile, repos] = await Promise.all([
      getJson<GithubProfile>(`${API}/users/${USER}`, combined),
      getJson<GithubRepo[]>(`${API}/users/${USER}/repos?per_page=100&sort=pushed`, combined),
    ])
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), profile, repos } satisfies CacheEntry))
    } catch {
      /* storage full or disabled — ignore */
    }
    return { profile, repos, source: 'live' }
  } catch (err) {
    if (signal?.aborted) throw err
    console.warn('[portfolio] GitHub API unavailable, using', cached ? 'stale cache' : 'bundled snapshot', err)
    if (cached) return { profile: cached.profile, repos: cached.repos, source: 'cache' }
    return { profile: fallbackProfile, repos: fallbackRepos, source: 'fallback' }
  }
}

/** Returns an absolute http(s) URL, or null for empty / unsafe values (e.g. `javascript:`). */
export function safeHttpUrl(u: string | null | undefined): string | null {
  const s = u?.trim()
  if (!s) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : `https://${s}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

export function toProjects(repos: GithubRepo[]): Project[] {
  return repos
    .filter((r) => !r.fork && !config.hidden.includes(r.name))
    .map((r) => {
      const o = config.repoOverrides[r.name] ?? {}
      const repoUrl = safeHttpUrl(r.html_url)
      return {
        ...r,
        html_url: repoUrl?.startsWith('https://github.com/')
          ? repoUrl
          : `https://github.com/${USER}/${encodeURIComponent(r.name)}`,
        homepage: safeHttpUrl(r.homepage),
        displayDescription: r.description || o.description || 'No description yet.',
        tags: o.tags ?? r.topics ?? [],
        featured: config.featured.includes(r.name),
      }
    })
}

/** Human-friendly repo name: "netflix-gpt-2" -> "Netflix Gpt 2". */
export function prettyName(name: string): string {
  return name.replace(/[-_]+/g, ' ').replace(/(^|\s)(\S)/g, (_, sp: string, c: string) => sp + c.toUpperCase())
}

const languageColors = new Map<string, string>([
  ['TypeScript', '#3178c6'],
  ['JavaScript', '#f1e05a'],
  ['HTML', '#e34c26'],
  ['CSS', '#563d7c'],
  ['Python', '#3572A5'],
])

export function languageColor(lang: string | null | undefined): string {
  return (lang && languageColors.get(lang)) || '#94a3b8'
}

/** Timestamp in ms, or 0 for missing / invalid dates. */
export function toTime(d: string | null | undefined): number {
  const t = d ? Date.parse(d) : NaN
  return Number.isNaN(t) ? 0 : t
}
