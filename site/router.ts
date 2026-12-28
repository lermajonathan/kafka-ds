import { useEffect, useState } from 'react'

/** '#/components/chip' → 'components/chip'. The home page is ''. What follows a "?" is the state of the page, not part of the route. */
export const routeOf = (hash: string) => hash.replace(/^#\/?/, '').replace(/\?.*$/, '').replace(/\/+$/, '')
export const paramsOf = (hash: string) => new URLSearchParams(hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '')

export function useRoute() {
  const [route, setRoute] = useState(() => routeOf(location.hash))
  useEffect(() => {
    const on = () => setRoute(routeOf(location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const href = (route: string) => '#/' + route
export const navigate = (route: string) => { location.hash = href(route) }

/** Rewrites the "?" of the current page without adding a step to the history, so going back returns to the page as it was left. */
export function replaceParams(params: Record<string, string>) {
  const kept = Object.entries(params).filter(([, v]) => v !== '')
  const query = kept.length ? '?' + new URLSearchParams(kept).toString() : ''
  history.replaceState(history.state, '', href(routeOf(location.hash)) + query)
}
/** Notes how far down the page the reader is, for when they come back to it. */
export const rememberScroll = () => history.replaceState({ ...history.state, y: window.scrollY }, '')
export const rememberedScroll = () => (history.state as { y?: number } | null)?.y ?? 0
