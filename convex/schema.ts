import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'
import { inventoryItem, stockItemFields, warehouseSettings } from './warehouseValidators'

export default defineSchema({
  warehouses: defineTable({
    owner: v.string(),
    name: v.optional(v.string()),
    settings: warehouseSettings,
    publishedSettings: v.optional(warehouseSettings)
  }).index('by_owner', ['owner']),

  stockItems: defineTable(stockItemFields.extend({ warehouseId: v.id('warehouses') }))
    .index('by_warehouseId', ['warehouseId'])
    .index('by_warehouseId_and_sku', ['warehouseId', 'sku']),

  warehouseViewers: defineTable({
    warehouseId: v.id('warehouses'),
    email: v.string()
  }).index('by_warehouseId_and_email', ['warehouseId', 'email']),

  publishedInventory: defineTable({
    warehouseId: v.id('warehouses'),
    position: v.number(),
    item: inventoryItem
  }).index('by_warehouseId_and_position', ['warehouseId', 'position'])
})
