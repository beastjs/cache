import { NuqsAdapter } from '@octanejs/nuqs/adapters/react'
import { createElement, createRoot } from 'octane'
import Stockroom from './Stockroom.btsx'
import './style.css'
import './styles/warehouse-settings.css'

const container = document.getElementById('app')
if (container === null) throw new Error('Missing #app container.')

createRoot(container).render(createElement(NuqsAdapter, {
  children: createElement(Stockroom, {})
}))
