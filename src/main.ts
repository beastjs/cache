import { createElement, createRoot } from 'octane'
import { getCurrentUser, subscribeToAuthState } from './lib/firebase'
import { consumeRedirectResult, isMessengerInAppBrowser } from './lib/firebase/auth'
import LandingPage from './pages/landing-page.btsx'
import './style.css'
import './styles/warehouse-settings.css'
import './styles/landing.css'
import './styles/dashboard.css'

const container = document.getElementById('app')
if (container === null) throw new Error('Missing #app container.')

const root = createRoot(container)
const url = new URL(window.location.href)
const params = url.searchParams

// Preserve existing bookmarks, including item links from before the landing page.
const legacyInventory = params.get('page') === 'inventory'
  || (!params.has('page') && ['item', 'slide', 'view'].some(key => params.has(key)))
if (!params.has('viewer')) {
  const page = params.get('page')
  if (page === 'settings' || legacyInventory) {
    url.pathname = page === 'settings' ? '/settings' : '/inventory'
    params.delete('page')
  }
  url.pathname = url.pathname.replace(/^\/(overview|inventory|settings)\/$/, '/$1')
  if (url.href !== window.location.href) history.replaceState(history.state, '', url)
}

if (params.has('viewer') || ['/overview', '/inventory', '/settings'].includes(url.pathname)) {
  void import('./router').then(({ stockroom }) => root.render(stockroom))
} else {
  document.title = 'Stockroom · Warehouse inventory management'
  if (isMessengerInAppBrowser()) void consumeRedirectResult()
  // Resolve returning sessions before painting the public home page.
  subscribeToAuthState(() => {
    if (getCurrentUser()) window.location.replace('/overview')
    else root.render(createElement(LandingPage, {}))
  })
}
