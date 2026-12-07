import { defineComponent, inject, provide, renderSlot } from 'vue'
import type { ComponentInternalInstance } from 'vue'
import { ssrRenderSlot } from 'vue/server-renderer'
import {
  getPageDependencyState,
  multipleRootsError,
  nestedRootError,
  ROOT_KEY,
} from '../state'

// The buffer format of Vue's server renderer: strings, nested buffers and
// promises of buffers (async components). hasAsync tells Vue to await.
type SSRBufferItem = string | SSRBuffer | Promise<SSRBuffer>
type SSRBuffer = SSRBufferItem[] & { hasAsync?: boolean }

/** Resolves when every async component in the items has rendered. */
async function settle(items: SSRBufferItem[]): Promise<void> {
  await Promise.allSettled(
    items.map(function (item) {
      if (item instanceof Promise) {
        return item.then(settle)
      }
      if (Array.isArray(item) && item.hasAsync) {
        return settle(item)
      }
    }),
  )
}

export default defineComponent({
  name: 'NuxtPageDependencyRoot',
  inheritAttrs: false,

  setup(_props, { slots }) {
    if (inject(ROOT_KEY, false)) {
      throw nestedRootError()
    }
    provide(ROOT_KEY, true)

    return function () {
      return renderSlot(slots, 'default')
    }
  },

  // On the server, Vue renders the slot (the page) as usual, and this
  // component also keeps what it renders. Once every async component in it
  // has rendered, the page has set its state, and <NuxtPageDependency>
  // components may render. The same technique as Nuxt's <NuxtClientFallback>.
  //
  // No async setup and no serverPrefetch: either would make this component a
  // useId() boundary on the server only.
  ssrRender: import.meta.server
    ? function (
        _ctx: unknown,
        push: (item: SSRBufferItem) => void,
        instance: ComponentInternalInstance,
      ) {
        const state = getPageDependencyState(instance.appContext.app.$nuxt)
        if (state.hasRoot) {
          throw multipleRootsError()
        }
        state.hasRoot = true
        state.rootRendered.resolve()

        const items: SSRBufferItem[] = []
        try {
          ssrRenderSlot(
            instance.slots,
            'default',
            {},
            null,
            function (item: SSRBufferItem) {
              items.push(item)
              push(item)
            },
            instance,
          )
        } catch (error) {
          state.pageRendered.resolve()
          throw error
        }

        settle(items).finally(state.pageRendered.resolve)
      }
    : undefined,
})
