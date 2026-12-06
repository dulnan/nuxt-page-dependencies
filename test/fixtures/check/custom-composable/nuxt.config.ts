import PageDependencies from '../../../../src/module'

export default defineNuxtConfig({
  modules: [PageDependencies],
  pageDependencies: {
    checkComposableCalled: ['usePageData'],
  },
  compatibilityDate: '2025-09-02',
})
