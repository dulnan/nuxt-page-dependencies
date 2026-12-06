import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildNuxt, loadNuxt } from '@nuxt/kit'
import type { ModuleOptions } from '../src/module'

const nuxi = fileURLToPath(
  new URL('../node_modules/.bin/nuxi', import.meta.url),
)

function fixture(name: string) {
  return fileURLToPath(new URL(`./fixtures/check/${name}`, import.meta.url))
}

/**
 * Runs `nuxi prepare`, which resolves the pages (and so runs the check) and
 * stops before bundling.
 */
async function nuxiPrepare(name: string) {
  try {
    const { stdout, stderr } = await promisify(execFile)(nuxi, [
      'prepare',
      fixture(name),
    ])
    return { exitCode: 0, output: stdout + stderr }
  } catch (e: any) {
    return { exitCode: e.code as number, output: e.stdout + e.stderr }
  }
}

/**
 * Does in-process what `nuxi prepare` does, for options the CLI has no flag
 * for. Only for cases that do not fail the build: a failed in-process build
 * leaves an unhandled rejection behind in Nuxt's debounced generateApp.
 */
async function prepare(
  name: string,
  options: { dev?: boolean; pageDependencies?: ModuleOptions } = {},
) {
  const nuxt = await loadNuxt({
    cwd: fixture(name),
    dev: options.dev ?? false,
    overrides: {
      _prepare: true,
      ...(options.pageDependencies && {
        pageDependencies: options.pageDependencies,
      }),
    },
  })
  try {
    await buildNuxt(nuxt)
  } finally {
    await nuxt.close()
  }
}

const missingCallError = `[nuxt-page-dependencies] - Page component "${fixture('missing-call')}/app/pages/index.vue" does not call the "renderPageDependencies" composable, which is required.`

describe('checkComposableCalled', () => {
  let consoleError: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleError.mockRestore()
  })

  it('fails the build when a page does not call renderPageDependencies', async () => {
    const { exitCode, output } = await nuxiPrepare('missing-call')
    expect(exitCode).toBe(1)
    expect(output).toContain(missingCallError)
    expect(output).toContain(
      'Can not build because not all page components await page dependencies.',
    )
  })

  it('accepts a custom composable called with arguments', async () => {
    const { exitCode, output } = await nuxiPrepare('custom-composable')
    expect(output).not.toContain('[nuxt-page-dependencies]')
    expect(exitCode).toBe(0)
  })

  it('only logs the missing call in dev', async () => {
    await prepare('missing-call', { dev: true })
    expect(consoleError).toHaveBeenCalledWith(missingCallError)
  })

  it('does not check pages when disabled', async () => {
    await prepare('missing-call', {
      pageDependencies: { checkComposableCalled: false },
    })
    expect(consoleError).not.toHaveBeenCalledWith(missingCallError)
  })
})
