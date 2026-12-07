import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  clearServerLogs,
  getServerLogs,
  setup,
  startServer,
} from '@nuxt/test-utils/e2e'
import { breadcrumb, errorHeading, get } from './utils'

describe('rootTimeout from runtime config', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
    nuxtConfig: {
      runtimeConfig: { pageDependencies: { rootTimeout: 100 } },
    },
  })

  it('uses a value set in runtimeConfig of nuxt.config', async () => {
    const res = await get('/contact?noRoot=1')
    expect(res.status).toBe(500)
    expect(errorHeading(res.html)).toBe('500 NuxtPageDependencyRoot is missing')
  })

  // The root renders 20 ms after the breadcrumb starts waiting
  // (?shell=20). An invalid value must not make the timeout fire before.
  it.each(['30s', '-1'])(
    'falls back to the default for NUXT_PAGE_DEPENDENCIES_ROOT_TIMEOUT=%s',
    async (value) => {
      // Before the restart: the server's readiness check already logs.
      clearServerLogs()
      await startServer({ env: { NUXT_PAGE_DEPENDENCIES_ROOT_TIMEOUT: value } })
      const res = await get('/contact?shell=20')
      expect(res.status).toBe(200)
      expect(breadcrumb(res.html)).toBe('Home / Contact')
      expect(getServerLogs().join('\n')).toContain(
        'rootTimeout must be a number of milliseconds',
      )
    },
  )
})
