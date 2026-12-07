export const warehouseCurrencies = {
  USD: 'US dollar',
  PHP: 'Philippine peso',
  EUR: 'Euro',
  GBP: 'British pound',
  CAD: 'Canadian dollar',
  AUD: 'Australian dollar',
  SGD: 'Singapore dollar',
  HKD: 'Hong Kong dollar',
  CNY: 'Chinese yuan'
} as const

export type WarehouseCurrency = keyof typeof warehouseCurrencies

export interface WarehouseSettings {
  type: string
  currency: WarehouseCurrency
  address: string
}

export const warehouseSettingsStorageKey = 'stockroom.settings.v1'
const defaults: WarehouseSettings = { type: 'General storage', currency: 'USD', address: '' }

export function isWarehouseSettings(value: unknown): value is WarehouseSettings {
  if (!value || typeof value !== 'object') return false
  const settings = value as Partial<WarehouseSettings>
  return typeof settings.type === 'string'
    && settings.type.trim().length > 0 && settings.type.length <= 80
    && typeof settings.currency === 'string' && Object.hasOwn(warehouseCurrencies, settings.currency)
    && typeof settings.address === 'string' && settings.address.length <= 500
}

export function loadWarehouseSettings(): WarehouseSettings {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(warehouseSettingsStorageKey) ?? 'null')
    if (isWarehouseSettings(stored)) return stored
  } catch {
    // Stockroom still works if browser storage is unavailable or malformed.
  }
  return { ...defaults }
}

export function viewerEmail(value: string) {
  const email = value.trim().toLowerCase()
  return email.length <= 254 && /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email) ? email : null
}

export function warehouseViewerUrl(shareId: string) {
  const url = new URL(window.location.pathname, window.location.origin)
  url.searchParams.set('viewer', shareId)
  return url.href
}
