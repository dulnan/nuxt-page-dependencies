import { fetch } from '@nuxt/test-utils/e2e'

/**
 * Requests a page as a browser would (HTML error pages, no redirect
 * following). A request that hangs is aborted after 4 s and reported as
 * 'timeout', so a hang fails the assertion instead of the whole run.
 */
export async function get(path: string) {
  try {
    const res = await fetch(path, {
      headers: { accept: 'text/html' },
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
    })
    return {
      status: res.status as number | 'timeout',
      location: res.headers.get('location'),
      html: await res.text(),
    }
  } catch (e) {
    if (e instanceof Error && ['TimeoutError', 'AbortError'].includes(e.name)) {
      return { status: 'timeout' as const, location: null, html: '' }
    }
    throw e
  }
}

export function breadcrumb(html: string) {
  return html.match(/<p id="breadcrumb">([^<]*)<\/p>/)?.[1]
}

export function errorHeading(html: string) {
  return html.match(/<h1 id="error">([^<]*)<\/h1>/)?.[1]
}
