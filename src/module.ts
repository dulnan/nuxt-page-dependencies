import { name, version } from '../package.json'
import { addComponent, createResolver, defineNuxtModule } from '@nuxt/kit'
import { DEFAULT_ROOT_TIMEOUT } from './runtime/constants'

export type ModuleOptions = {
  /**
   * How long, in milliseconds, a <NuxtPageDependency> waits during SSR for
   * <NuxtPageDependencyRoot> to start rendering. When it expires, the request
   * fails with an error that names the missing root.
   *
   * It does not limit how long the page itself takes: the root normally
   * starts rendering in the same render pass as the dependency.
   *
   * `false` waits forever.
   *
   * Can be changed at runtime with NUXT_PAGE_DEPENDENCIES_ROOT_TIMEOUT
   * (`0` waits forever).
   *
   * @default 30000
   */
  rootTimeout?: number | false
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name,
    configKey: 'pageDependencies',
    version,
    compatibility: {
      nuxt: '>=4.7.0',
    },
  },
  defaults: {
    rootTimeout: DEFAULT_ROOT_TIMEOUT,
  },
  setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)

    // Runtime config is typed from this value, so `false` is stored as 0. A
    // value already in runtimeConfig (from nuxt.config or a layer) wins.
    nuxt.options.runtimeConfig.pageDependencies = Object.assign(
      {
        rootTimeout:
          options.rootTimeout === false
            ? 0
            : (options.rootTimeout ?? DEFAULT_ROOT_TIMEOUT),
      },
      nuxt.options.runtimeConfig.pageDependencies,
    )

    addComponent({
      filePath: resolve('./runtime/components/NuxtPageDependency'),
      name: 'NuxtPageDependency',
      global: true,
    })

    addComponent({
      filePath: resolve('./runtime/components/NuxtPageDependencyRoot'),
      name: 'NuxtPageDependencyRoot',
      global: true,
    })
  },
})
