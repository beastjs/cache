import { createElement, useMemo } from 'octane'
import { createRootRoute, createRoute, createRouter, lazyRouteComponent, RouterProvider, type RouteComponent, stringifySearchWith, useLocation } from '@octanejs/tanstack-router'
import { renderQueryString, unstable_createAdapterProvider } from '@octanejs/nuqs/adapters/custom'
import Stockroom from './Stockroom.btsx'

const page = (load: () => Promise<{ default: RouteComponent }>) =>
  lazyRouteComponent(load) as RouteComponent

const root = createRootRoute({ component: Stockroom })
const routeTree = root.addChildren([
  createRoute({ getParentRoute: () => root, path: '/overview', component: page(() => import('./pages/overview.btsx')) }),
  createRoute({ getParentRoute: () => root, path: '/inventory', component: page(() => import('./pages/inventory.btsx')) }),
  createRoute({ getParentRoute: () => root, path: '/settings', component: page(() => import('./pages/warehouse-settings.btsx')) })
])

const router = createRouter({
  routeTree,
  scrollRestoration: true,
  // Keep IDs as plain strings, including numeric-looking item IDs.
  parseSearch: search => Object.fromEntries(new URLSearchParams(search)),
  stringifySearch: stringifySearchWith(String)
})

// Let the router own history for nuqs item, slide and view changes too.
const NuqsAdapter = unstable_createAdapterProvider(function useInventorySearch() {
  const { pathname, searchStr } = useLocation()
  return {
    pathname,
    searchParams: useMemo(() => new URLSearchParams(searchStr), [searchStr]),
    updateUrl: (search, options) => router.navigate({
      href: pathname + renderQueryString(search),
      replace: options.history === 'replace',
      resetScroll: options.scroll
    })
  }
})

export const stockroom = createElement(NuqsAdapter, { children: createElement(RouterProvider, { router }) })
