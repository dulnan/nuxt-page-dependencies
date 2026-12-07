# nuxt-page-dependencies

**Defer rendering of components that depend on page data during SSR**

This Nuxt module defers the server-side rendering of components outside of the
page component (think breadcrumbs, language links) until the page has finished
rendering, so they render with the state the page sets.

The obvious solution would be to put all components that depend on page data
into the page component itself. But this would render them on every route
change, which is most likely not what we want.

## Setup

```bash
npm install --save nuxt-page-dependencies
```

```typescript
export default defineNuxtConfig({
  modules: ['nuxt-page-dependencies'],
})
```

## Usage

### Wrap `<NuxtPage>` with `<NuxtPageDependencyRoot>`

Usually in `app.vue`. Wrap only `<NuxtPage>`, not the layout:

```vue
<template>
  <NuxtLayout>
    <NuxtPageDependencyRoot>
      <NuxtPage />
    </NuxtPageDependencyRoot>
  </NuxtLayout>
</template>
```

### Wrap components that need page data with `<NuxtPageDependency>`

For example in the layout:

```vue
<template>
  <div>
    <NuxtPageDependency>
      <Breadcrumb />
    </NuxtPageDependency>
    <slot />
  </div>
</template>
```

That's it. Pages don't need to do anything.

## The problem

Let's say you have a layout component in `layouts/default.vue`:

```vue
<template>
  <div class="default-layout">
    <Navbar />
    <Breadcrumb />
    <div>
      <slot></slot>
    </div>
  </div>
</template>
```

And this component that renders the current breadcrumb:

```vue
<template>
  <ul class="breadcrumb">
    <li v-for="(link, i) in breadcrumbs" :key="i">
      <NuxtLink :to="link.url">{{ link.label }}</NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
const { breadcrumbs } = useBreadcrumb()
</script>
```

And a page component like this:

```vue
<template>
  <div>
    <h1>{{ page?.title }}</h1>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { setBreadcrumbs } = useBreadcrumb()

const { data: page } = await useAsyncData(() => {
  return $fetch('/api/get-page', {
    query: {
      path: route.path,
    },
  })
})

setBreadcrumbs(page.value.breadcrumb)
</script>
```

This results in the following component tree (simplified):

```
- <App>
  - <Layout>
    - <Navbar>
    - <Breadcrumb>
    - <NuxtPage>
      - <YourPageComponent>
```

During SSR, the `<Breadcrumb>` component renders no breadcrumb, because
`breadcrumbs` is still empty: the page has not set it yet.

## The solution

`<NuxtPageDependency>` renders its default slot on the server only once
everything inside `<NuxtPageDependencyRoot>` has finished rendering:

```vue
<template>
  <NuxtPageDependency>
    <ul class="breadcrumb">
      <li v-for="(link, i) in breadcrumbs" :key="i">
        <NuxtLink :to="link.url">{{ link.label }}</NuxtLink>
      </li>
    </ul>
  </NuxtPageDependency>
</template>

<script setup lang="ts">
const { breadcrumbs } = useBreadcrumb()
</script>
```

It wraps any part of a template, as in the example above.

"Finished" includes:

- the page component, including everything it awaits,
- nested child pages,
- any component inside the page, so a component of the page may set the state as
  well.

A page that renders no content on the server does not block either: an error
(`throw createError()`, `showError()`), a redirect (`navigateTo()`), a
`.client.vue` or `.server.vue` page. On the client, `<NuxtPageDependency>`
renders right away and updates reactively.

### How it works

On the server, `<NuxtPageDependencyRoot>` renders `<NuxtPage>` into a buffer of
its own and waits until every async component in it has rendered. Then it
releases the `<NuxtPageDependency>` components, which wait in
`onServerPrefetch()`. Nuxt's `<NuxtClientFallback>` uses the same technique.

## Options

```typescript
export default defineNuxtConfig({
  modules: ['nuxt-page-dependencies'],
  pageDependencies: {
    rootTimeout: 30000,
  },
})
```

### `rootTimeout`

Default: `30000` (milliseconds).

How long a `<NuxtPageDependency>` waits during SSR for
`<NuxtPageDependencyRoot>` to start rendering. When it expires, the request
fails with the error `NuxtPageDependencyRoot is missing`.

It does not limit how long the page takes: the root normally starts rendering in
the same render pass as the dependency. Increase it only if something slow
renders between the two, for example a layout with a slow async setup that
contains the root while the dependency sits in `app.vue`.

`false` waits forever. At runtime, set `NUXT_PAGE_DEPENDENCIES_ROOT_TIMEOUT`
(`0` waits forever). A value that is not a number of milliseconds logs a warning
and uses the default.

## Errors

These setups are not supported and render the error page with status 500:

| Error                                              | Cause                                                                                                                                         |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `NuxtPageDependencyRoot is missing`                | A `<NuxtPageDependency>` rendered, but no `<NuxtPageDependencyRoot>` within `rootTimeout`. Check every layout if the root is in your layouts. |
| `NuxtPageDependency inside NuxtPageDependencyRoot` | The root waits for everything inside it, so a dependency inside it would wait forever. Wrap only `<NuxtPage>` with the root.                  |
| `Nested NuxtPageDependencyRoot`                    | Wrap only the top-level `<NuxtPage>`; nested pages are covered by it.                                                                         |
| `Multiple NuxtPageDependencyRoot`                  | Only one root may render per request: the first one to finish would render the dependencies.                                                  |

## Limitations

- Content a page moves out of its tree with `<Teleport>` is not awaited.
- A `<NuxtPageDependency>` inside a server component renders right away: the
  server component renders in a request of its own, without the page.

## Upgrading from 1.x

1. Wrap `<NuxtPage>` with `<NuxtPageDependencyRoot>`.
2. Delete every `renderPageDependencies()` call, in pages and in your own
   composables. The composable no longer exists. An explicit
   `import { renderPageDependencies } from '#imports'` fails the build. An
   auto-imported call fails only at runtime, with a `ReferenceError` (500);
   `nuxi typecheck` reports it at build time.
3. Move every `<NuxtPageDependency>` out of page components, including shared
   components used inside pages. 1.x rendered it there; 2.x renders the error
   page (`NuxtPageDependency inside NuxtPageDependencyRoot`).
4. Remove the `checkComposableCalled` option.

Version 2 requires Nuxt 4.7 or newer.
