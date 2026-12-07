import type { InjectionKey } from 'vue'
import { createError, type NuxtApp } from '#app'
import { DEFAULT_ROOT_TIMEOUT } from './constants'

/** Provided by <NuxtPageDependencyRoot> to everything rendered inside it. */
export const ROOT_KEY: InjectionKey<true> = Symbol('NuxtPageDependencyRoot')

/** Per-request state on the server, shared by the root and the dependencies. */
export type PageDependencyState = {
  /** Whether a <NuxtPageDependencyRoot> has started rendering. */
  hasRoot: boolean

  /** Resolves when <NuxtPageDependencyRoot> starts rendering. */
  rootRendered: PromiseWithResolvers<void>

  /** Resolves when everything inside <NuxtPageDependencyRoot> has rendered. */
  pageRendered: PromiseWithResolvers<void>
}

export function getPageDependencyState(nuxtApp: NuxtApp): PageDependencyState {
  return (nuxtApp._pageDependencies ??= {
    hasRoot: false,
    rootRendered: Promise.withResolvers(),
    pageRendered: Promise.withResolvers(),
  })
}

const PREFIX = '[nuxt-page-dependencies]'

let warnedInvalidTimeout = false

/**
 * The rootTimeout option in milliseconds, 0 to wait forever. Runtime config
 * can be set from an environment variable, so the value may be anything.
 */
export function getRootTimeout(nuxtApp: NuxtApp): number {
  const value: unknown = nuxtApp.$config.pageDependencies.rootTimeout
  const timeout = Number(value)
  if (Number.isFinite(timeout) && timeout >= 0) {
    return timeout
  }

  if (!warnedInvalidTimeout) {
    warnedInvalidTimeout = true
    console.warn(
      `${PREFIX} rootTimeout must be a number of milliseconds, got ${JSON.stringify(value)}. Using ${DEFAULT_ROOT_TIMEOUT}.`,
    )
  }
  return DEFAULT_ROOT_TIMEOUT
}

export function missingRootError(timeout: number) {
  return createError({
    statusCode: 500,
    statusMessage: 'NuxtPageDependencyRoot is missing',
    message: `${PREFIX} <NuxtPageDependency> waited ${timeout} ms for <NuxtPageDependencyRoot> to render. Wrap <NuxtPage> with <NuxtPageDependencyRoot>, in app.vue or in every layout. If something slow renders between the two, increase the rootTimeout option.`,
  })
}

export function dependencyInsideRootError() {
  return createError({
    statusCode: 500,
    statusMessage: 'NuxtPageDependency inside NuxtPageDependencyRoot',
    message: `${PREFIX} <NuxtPageDependency> can not be used inside <NuxtPageDependencyRoot>, because the root waits for it. Place it outside, for example in the layout, and wrap only <NuxtPage> with <NuxtPageDependencyRoot>.`,
  })
}

export function nestedRootError() {
  return createError({
    statusCode: 500,
    statusMessage: 'Nested NuxtPageDependencyRoot',
    message: `${PREFIX} <NuxtPageDependencyRoot> can not be nested. Wrap only the top-level <NuxtPage>; nested pages are covered by it.`,
  })
}

export function multipleRootsError() {
  return createError({
    statusCode: 500,
    statusMessage: 'Multiple NuxtPageDependencyRoot',
    message: `${PREFIX} Only one <NuxtPageDependencyRoot> may render per request, because the first one to finish would render the dependencies. Wrap only the top-level <NuxtPage>.`,
  })
}

declare module '#app' {
  interface NuxtApp {
    _pageDependencies?: PageDependencyState
  }
}
