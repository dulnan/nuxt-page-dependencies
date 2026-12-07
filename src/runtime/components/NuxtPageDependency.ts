import { defineComponent, inject, onServerPrefetch, watch } from 'vue'
import { showError, useNuxtApp } from '#app'
import {
  dependencyInsideRootError,
  getPageDependencyState,
  getRootTimeout,
  missingRootError,
  ROOT_KEY,
} from '../state'

export default defineComponent({
  name: 'NuxtPageDependency',

  // Fixes "[Vue warn]: Extraneous non-props attributes (data-v-inspector)
  // were passed to component but could not be automatically inherited because
  // component renders fragment or text root nodes."
  inheritAttrs: false,

  setup(_props, ctx) {
    // <NuxtPageDependencyRoot> waits for everything inside it, so waiting for
    // the root here would never end.
    if (inject(ROOT_KEY, false)) {
      throw dependencyInsideRootError()
    }

    if (!ctx.slots.default) {
      return function () {
        return null
      }
    }

    const nuxtApp = useNuxtApp()

    // An error or a redirect outside the root, for example in the layout, can
    // keep the root from rendering. Both end the wait: the response is the
    // error page or the redirect.
    let stopWaiting: (() => void) | undefined
    if (import.meta.server) {
      watch(
        () => nuxtApp.payload.error,
        function (error) {
          if (error) {
            stopWaiting?.()
          }
        },
        { flush: 'sync' },
      )
    }

    // On the server, Vue renders the slot only once this promise resolves:
    // when everything inside <NuxtPageDependencyRoot> has rendered.
    //
    // Not an async setup: Vue makes a component with an async setup or a
    // serverPrefetch hook a boundary for useId(). An async setup exists only
    // on the server, so every useId() after it differed between server and
    // client. onServerPrefetch also registers in the browser (where it never
    // runs), so both sides get the boundary.
    onServerPrefetch(function () {
      // The error page, a redirect and server components (islands) render no
      // page.
      if (
        nuxtApp.payload.error ||
        nuxtApp.ssrContext?.islandContext ||
        nuxtApp.ssrContext?.['~renderResponse']
      ) {
        return
      }

      const state = getPageDependencyState(nuxtApp)
      const timeout = getRootTimeout(nuxtApp)

      return new Promise<void>(function (resolve) {
        // The root normally starts rendering in the same render pass, so the
        // timer only expires when it is missing. 0: rootTimeout is false,
        // wait forever.
        const timer = timeout
          ? setTimeout(function () {
              // showError() instead of rejecting: a <NuxtErrorBoundary>
              // around this component would catch a rejection and hide it.
              nuxtApp.runWithContext(function () {
                showError(missingRootError(timeout))
              })
              done()
            }, timeout)
          : undefined
        const unhookRedirect = nuxtApp.hooks.hookOnce('app:redirected', done)

        function done() {
          clearTimeout(timer)
          unhookRedirect()
          stopWaiting = undefined
          resolve()
        }

        stopWaiting = done
        state.pageRendered.promise.then(done)
        state.rootRendered.promise.then(function () {
          clearTimeout(timer)
        })
      })
    })

    return function () {
      return ctx.slots.default!()
    }
  },
})
