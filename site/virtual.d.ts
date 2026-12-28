/// <reference types="vite/client" />
declare module 'virtual:kafka-site' {
  import type { Example } from '../examples/types'
  interface Page { path: string; title: string }
  interface Component { id: string; path: string; name: string; summary: string; once: boolean }
  const data: {
    version: string
    counts: { components: number; tokens: number }
    components: Component[]
    families: { name: string; ids: string[] }[]
    pages: Page[]
    repo: string
  }
  export default data
  /** The html of a page, fetched when it opens. A component also brings its tokens: [name, semantic it comes from, light, dark or '' when it is the same]. */
  export interface PageContent { html: string; tokens: [string, string, string, string][] }
  export const pageLoaders: Record<string, () => Promise<PageContent>>
  /** The runnable examples of a component, fetched when its page opens. */
  export const exampleLoaders: Record<string, () => Promise<Example[]>>
}

/** See scripts/site/tokens.mjs. */
declare module 'virtual:kafka-site-tokens' {
  type Mode4 = [light: string, dark: string, high: string, highDark: string]
  const data: {
    all: [name: string, tier: 0 | 1 | 2, light: string, dark: string, high: string, highDark: string][]
    counts: [number, number, number]
    colors: Record<string, Mode4>
    ramps: [string, [string, string][]][]
    type: { key: string; cls: string; weight: number; size: string; leading: number | string }[]
    space: [string, string][]
    radius: [string, string][]
    pages: { kind: string; width: number; height: number; top: number; bottom: number; inner: number; outer: number }[]
    baseline: string
    contrast: [fg: string, bg: string, min: number, light: number, dark: number, high: number, highDark: number, minHigh: number][]
  }
  export default data
}
