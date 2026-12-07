import type { WarehouseCurrency } from './warehouse-settings'

export const categories = ['Sheet & plate', 'Tubing', 'Angle', 'Flat bar', 'Round bar', 'Other'] as const
export type Category = typeof categories[number]

export interface InventoryItem {
  id: string
  name: string
  sku: string
  category: Category
  description: string
  quantity: number
  marketCents: number
  sellCents: number
  createdAt: number
}

const seed: InventoryItem[] = [
  { id: 'mild-steel-sheet', name: 'Mild Steel Sheet', sku: 'MS-SH-014', category: 'Sheet & plate', description: 'A36 · 4′ × 8′ × 1/4″', quantity: 42, marketCents: 9400, sellCents: 12500, createdAt: 0 },
  { id: 'steel-square-tube', name: 'Steel Square Tube', sku: 'ST-SQ-200', category: 'Tubing', description: 'A500 · 2″ × 2″ × 20′', quantity: 86, marketCents: 3850, sellCents: 5200, createdAt: 0 },
  { id: 'steel-angle', name: 'Steel Angle', sku: 'ST-AN-150', category: 'Angle', description: 'A36 · 1-1/2″ × 1-1/2″ × 20′', quantity: 64, marketCents: 2400, sellCents: 3350, createdAt: 0 },
  { id: 'stainless-flat-bar', name: 'Stainless Flat Bar', sku: 'SS-FB-304', category: 'Flat bar', description: '304 · 2″ × 1/4″ × 12′', quantity: 28, marketCents: 5450, sellCents: 7600, createdAt: 0 },
  { id: 'steel-round-bar', name: 'Steel Round Bar', sku: 'ST-RB-075', category: 'Round bar', description: '1018 · Ø 3/4″ × 12′', quantity: 112, marketCents: 1675, sellCents: 2350, createdAt: 0 },
  { id: 'aluminum-plate', name: 'Aluminum Plate', sku: 'AL-PL-606', category: 'Sheet & plate', description: '6061-T6 · 2′ × 4′ × 1/2″', quantity: 16, marketCents: 16800, sellCents: 22800, createdAt: 0 },
]

export const storagePrefix = 'stockroom.inventory.v1.'
export const formatCount = new Intl.NumberFormat('en-US').format

function priceParts(cents: number | bigint) {
  const amount = BigInt(cents)
  return { dollars: amount / 100n, fraction: String(amount % 100n).padStart(2, '0') }
}

const moneyFormatters = new Map<string, Intl.NumberFormat>()

export function formatMoney(cents: number | bigint, showCents = true, currency: WarehouseCurrency = 'USD') {
  const { dollars, fraction } = priceParts(cents)
  const digits = showCents || fraction !== '00' ? 2 : 0
  const key = `${currency}:${digits}`
  let formatter = moneyFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits
    })
    moneyFormatters.set(key, formatter)
  }
  return formatter.formatToParts(dollars).map(part => part.type === 'fraction' ? fraction : part.value).join('')
}

export function priceInputValue(cents: number) {
  const { dollars, fraction } = priceParts(cents)
  return `${dollars}.${fraction}`
}

export function materialPhoto(item: InventoryItem) {
  return seed.some(sample => sample.id === item.id && sample.category === item.category)
    ? `/materials/${item.id}.webp`
    : undefined
}

export function summarize(items: InventoryItem[]) {
  return items.reduce((summary, item) => {
    const quantity = BigInt(item.quantity)
    summary.units += quantity
    summary.market += quantity * BigInt(item.marketCents)
    summary.sell += quantity * BigInt(item.sellCents)
    return summary
  }, { units: 0n, market: 0n, sell: 0n })
}

export function filterItems(items: InventoryItem[], query: string, category: Category | '') {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return items.filter(item => {
    if (category && item.category !== category) return false
    const text = `${item.name} ${item.sku} ${item.category} ${item.description}`.toLowerCase()
    return terms.every(term => text.includes(term))
  })
}

function isCategory(value: unknown): value is Category {
  return categories.some(category => category === value)
}

function isNonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isInventoryItem(value: unknown): value is InventoryItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Partial<InventoryItem>
  return typeof item.id === 'string'
    && typeof item.name === 'string'
    && typeof item.sku === 'string'
    && isCategory(item.category)
    && typeof item.description === 'string'
    && isNonnegativeInteger(item.quantity)
    && isNonnegativeInteger(item.marketCents)
    && isNonnegativeInteger(item.sellCents)
    && isNonnegativeInteger(item.createdAt)
}

export function loadInventory() {
  const items = new Map(seed.map(item => [item.id, item]))
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(storagePrefix)) continue
      try {
        const item: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
        if (isInventoryItem(item) && key === storagePrefix + item.id) items.set(item.id, item)
      } catch {
        // A malformed entry can be skipped without affecting the rest of the catalog.
      }
    }
  } catch {
    // The sample catalog is usable when browser storage is unavailable.
  }
  return [...items.values()].sort((a, b) => b.createdAt - a.createdAt)
}

function readCents(value: string) {
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return null
  const [whole, decimal = ''] = value.split('.')
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2, '0'))
  return isNonnegativeInteger(cents) ? cents : null
}

type SaveResult = { items: InventoryItem[] } | { error: string }

export function saveItem(form: FormData, original: InventoryItem | null): SaveResult {
  const field = (name: string) => String(form.get(name) ?? '').trim()
  const name = field('name')
  const quantityText = field('quantity')
  const quantity = Number(quantityText)
  const marketCents = readCents(field('market'))
  const sellCents = readCents(field('sell'))
  const category = field('category')
  if (!name) return { error: 'Enter an item name.' }
  if (!/^\d+$/.test(quantityText) || !isNonnegativeInteger(quantity)) return { error: 'Enter a whole number for the quantity.' }
  if (marketCents === null || sellCents === null) return { error: 'Enter both prices with up to two decimal places.' }
  if (!isCategory(category)) return { error: 'Choose a category.' }

  const id = original?.id ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), word => word.toString(16).padStart(8, '0')).join('')
  const sku = field('sku').toUpperCase() || original?.sku || `STK-${id.slice(0, 8).toUpperCase()}`
  const items = loadInventory()
  if (items.some(item => item.id !== id && item.sku.toUpperCase() === sku)) return { error: 'That SKU already belongs to another item.' }

  const item = { id, name, sku, quantity, marketCents, sellCents, category, description: field('description'), createdAt: original?.createdAt ?? Date.now() }
  try {
    localStorage.setItem(storagePrefix + id, JSON.stringify(item))
  } catch {
    return { error: 'Could not save this item. Check that browser storage is available and try again.' }
  }
  return { items: loadInventory() }
}
