import { createElement, createRoot } from 'octane'
import { consumeRedirectResult, isMessengerInAppBrowser } from './lib/firebase/auth'
import LandingPage from './pages/landing-page.btsx'
import './style.css'
import './styles/warehouse-settings.css'
import './styles/landing.css'

const container = document.getElementById('app')
if (container === null) throw new Error('Missing #app container.')

const root = createRoot(container)
const url = new URL(window.location.href)
const params = url.searchParams

// Preserve existing bookmarks, including item links from before the landing page.
const legacyInventory = params.get('page') === 'inventory'
  || (!params.has('page') && ['item', 'slide', 'view'].some(key => params.has(key)))
if (!params.has('viewer') && (legacyInventory || url.pathname === '/inventory/')) {
  url.pathname = '/inventory'
  if (legacyInventory) params.delete('page')
  history.replaceState(history.state, '', url)
}

if (params.has('viewer') || url.pathname === '/inventory' || params.get('page') === 'settings') {
  void Promise.all([import('./Stockroom.btsx'), import('@octanejs/nuqs/adapters/react')])
    .then(([{ default: Stockroom }, { NuqsAdapter }]) => {
      root.render(createElement(NuqsAdapter, { children: createElement(Stockroom, {}) }))
    })
} else {
  document.title = 'Stockroom · Warehouse inventory management'
  root.render(createElement(LandingPage, {}))
  if (isMessengerInAppBrowser()) {
    void consumeRedirectResult().then(result => {
      if (result) window.location.replace('/inventory')
    })
  }
}
