import { useEffect } from 'react'

/**
 * Adds `is-visible` to `.reveal` elements as they scroll into view.
 * Call once at the app root: a MutationObserver picks up `.reveal` elements
 * added later (e.g. cards rendered after data loads or filters change),
 * so callers never need to pass dependencies.
 */
export function useReveal(): void {
  useEffect(() => {
    const reveal = (el: Element) => el.classList.add('is-visible')

    if (!('IntersectionObserver' in window)) {
      const showAll = () => document.querySelectorAll('.reveal:not(.is-visible)').forEach(reveal)
      showAll()
      const mo = new MutationObserver(showAll)
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
      return () => mo.disconnect()
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            reveal(e.target)
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0 },
    )

    const observeNew = () => document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => io.observe(el))
    observeNew()

    // Re-scan on DOM additions, and when React rewrites a className (which drops `is-visible`).
    const mo = new MutationObserver(observeNew)
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })

    return () => {
      mo.disconnect()
      io.disconnect()
    }
  }, [])
}
