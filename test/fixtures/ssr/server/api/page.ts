import { defineEventHandler, getQuery } from 'h3'

type Page = {
  title: string
  breadcrumb: string[]
  footer: string
}

const pages: Record<string, Page> = {
  '/': {
    title: 'Home',
    breadcrumb: ['Home'],
    footer: 'Footer of Home',
  },
  '/contact': {
    title: 'Contact us',
    breadcrumb: ['Home', 'Contact'],
    footer: 'Footer of Contact',
  },
  '/about/team': {
    title: 'Our team',
    breadcrumb: ['Home', 'About', 'Team'],
    footer: 'Footer of Team',
  },
}

export default defineEventHandler((event) => {
  const { path } = getQuery(event)
  return (typeof path === 'string' && pages[path]) || null
})
