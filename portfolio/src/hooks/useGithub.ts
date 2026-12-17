import { useEffect, useState } from 'react'
import { fetchGithubData, type GithubData } from '../lib/github'

export function useGithub() {
  const [data, setData] = useState<GithubData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ctrl = new AbortController()
    fetchGithubData(ctrl.signal)
      .then((d) => {
        if (!ctrl.signal.aborted) setData(d)
      })
      .catch((err: unknown) => {
        if (!ctrl.signal.aborted) console.error('[portfolio] failed to load GitHub data', err)
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })
    return () => ctrl.abort()
  }, [])

  return { data, loading }
}
