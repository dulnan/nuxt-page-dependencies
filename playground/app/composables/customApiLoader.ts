import { useFooter } from '#imports'

function loadData(): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(Date.now().toString())
    }, 1000)
  })
}

export default async function (): Promise<string> {
  // Taken before the await: the Nuxt context is lost after it.
  const { setNewsletterVisibility } = useFooter()
  const data = await loadData()
  setNewsletterVisibility(true)

  return data
}
