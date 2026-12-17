import { config } from '../config'

const year = new Date().getFullYear()

export function Footer({ source }: { source?: 'live' | 'cache' | 'fallback' }) {
  return (
    <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 text-sm text-slate-500 sm:flex-row sm:px-8 dark:text-slate-400">
        <p>
          © {year} {config.name}. Built with React, TypeScript & Tailwind.
        </p>
        {source && (
          <p>
            Project data:{' '}
            {source === 'fallback' ? 'saved snapshot (GitHub API unavailable)' : 'live from GitHub'}
          </p>
        )}
      </div>
    </footer>
  )
}
