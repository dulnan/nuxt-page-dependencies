import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { createPage, setup } from '@nuxt/test-utils/e2e'

describe('client', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
    browser: true,
    // Nuxt 5 default: the client's callHook no longer always returns a promise.
    nuxtConfig: { experimental: { asyncCallHook: false } },
  })

  it('returns a promise from renderPageDependencies on client-side navigation', async () => {
    const page = await createPage('/contact')
    const consoleError = page
      .waitForEvent('console', { predicate: (m) => m.type() === 'error' })
      .then((m) => m.text())
      .catch(() => null)
    await page.click('#promise-link')
    // Without a promise, .then() throws and the page renders nothing.
    const result = await Promise.race([
      page.locator('#promise').textContent(),
      consoleError,
    ])
    expect(result).toBe('resolved')
  })
})
