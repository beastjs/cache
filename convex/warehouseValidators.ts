import { v } from 'convex/values'

export const warehouseSettings = v.object({
  type: v.string(),
  currency: v.union(
    v.literal('USD'), v.literal('PHP'), v.literal('EUR'),
    v.literal('GBP'), v.literal('CAD'), v.literal('AUD'),
    v.literal('SGD'), v.literal('HKD'), v.literal('CNY')
  ),
  address: v.string()
})

export const inventoryItem = v.object({
  id: v.string(),
  name: v.string(),
  sku: v.string(),
  category: v.union(
    v.literal('Sheet & plate'), v.literal('Tubing'), v.literal('Angle'),
    v.literal('Flat bar'), v.literal('Round bar'), v.literal('Other')
  ),
  description: v.string(),
  quantity: v.number(),
  marketCents: v.number(),
  sellCents: v.number(),
  createdAt: v.number()
})
