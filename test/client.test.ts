import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { createPage, setup, url } from '@nuxt/test-utils/e2e'

describe('client', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
    browser: true,
  })

  it('gives a component after a NuxtPageDependency the same useId() on server and client', async () => {
    const page = await createPage()
    const response = await page.goto(url('/contact'), {
      waitUntil: 'hydration',
    })
    const serverId = (await response!.text()).match(
      /<p id="use-id" data-id="([^"]+)"/,
    )?.[1]
    const clientId = await page.locator('#client-id').textContent()
    expect(serverId).toMatch(/^v-/)
    expect(clientId).toBe(serverId)
  })

  it('hydrates a nested route without a mismatch', async () => {
    const page = await createPage()
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto(url('/parent/child'), { waitUntil: 'hydration' })
    expect(await page.locator('#breadcrumb').textContent()).toBe(
      'Home / Parent / Child',
    )
    expect(errors).toEqual([])
  })
})
