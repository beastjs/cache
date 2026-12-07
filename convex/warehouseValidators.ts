import { v, type Infer } from 'convex/values'
import { categories } from '../shared/inventory-categories'
import { itemConditions } from '../shared/item-conditions'

export const warehouseSettings = v.object({
  type: v.string(),
  currency: v.union(
    v.literal('USD'), v.literal('PHP'), v.literal('EUR'),
    v.literal('GBP'), v.literal('CAD'), v.literal('AUD'),
    v.literal('SGD'), v.literal('HKD'), v.literal('CNY')
  ),
  address: v.string()
})

export const stockItemFields = v.object({
  name: v.string(),
  sku: v.string(),
  category: v.union(...categories.map(category => v.literal(category))),
  description: v.string(),
  quantity: v.number(),
  condition: v.optional(v.union(v.null(), ...itemConditions.map(condition => v.literal(condition)))),
  marketCents: v.number(),
  sellCents: v.number()
})

export const inventoryItem = stockItemFields.extend({
  id: v.string(),
  createdAt: v.number()
})

export function hasValidStockItemFields(item: Infer<typeof stockItemFields>) {
  return item.name.trim().length > 0 && item.name.length <= 100
    && item.sku.trim().length > 0 && item.sku.length <= 40
    && item.description.length <= 120
    && [item.quantity, item.marketCents, item.sellCents]
      .every(value => Number.isSafeInteger(value) && value >= 0)
}
