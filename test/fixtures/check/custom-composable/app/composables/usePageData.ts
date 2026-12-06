import { renderPageDependencies } from '#imports'

export async function usePageData(path: string) {
  const page = { title: `Page at ${path}` }
  await renderPageDependencies()
  return page
}
