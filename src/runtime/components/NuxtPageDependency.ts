import { defineComponent, onServerPrefetch } from 'vue'
import { useNuxtApp } from '#imports'

export default defineComponent({
  name: 'NuxtPageDependency',

  // Fixes "[Vue warn]: Extraneous non-props attributes (data-v-inspector)
  // were passed to component but could not be automatically inherited because
  // component renders fragment or text root nodes."
  inheritAttrs: false,

  setup(_props, ctx) {
    if (!ctx.slots.default) {
      return
    }

    const nuxtApp = useNuxtApp()

    // On the server, Vue renders the slot only once this promise resolves:
    // after renderPageDependencies() or an error.
    //
    // Not an async setup: Vue makes a component with an async setup or a
    // serverPrefetch hook a boundary for useId(). An async setup exists only
    // on the server, so every useId() after it differed between server and
    // client. onServerPrefetch also registers in the browser (where it never
    // runs), so both sides get the boundary.
    onServerPrefetch(function () {
      if (nuxtApp.payload.error || nuxtApp._nuxtPageDependenciesRendered) {
        return
      }

      return new Promise<void>(function (resolve) {
        const resolver = function () {
          resolve()
        }

        // Called manually by using renderPageDependencies() composable.
        nuxtApp.hooks.hookOnce('nuxt-page-dependencies:rendered', resolver)

        // When any error happens, resolve.
        nuxtApp.hooks.hookOnce('app:error', resolver)
        nuxtApp.hooks.hookOnce('vue:error', resolver)
      })
    })

    return function () {
      return ctx.slots.default!()
    }
  },
})
