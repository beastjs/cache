import { paginationOptsValidator, paginationResultValidator } from 'convex/server'
import { ConvexError, v, type Infer } from 'convex/values'
import type { Id } from './_generated/dataModel'
import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server'
import schema from './schema'
import { defaultSettings, ownedWarehouse, requireIdentity } from './warehouseAccess'
import { hasValidStockItemFields, stockItemFields } from './warehouseValidators'

const stockItem = schema.doc('stockItems')

function normalizeItem(item: Infer<typeof stockItemFields>) {
  const fields = { ...item, name: item.name.trim(), sku: item.sku.trim().toUpperCase(), description: item.description.trim() }
  if (!hasValidStockItemFields(fields)) throw new ConvexError('Enter valid stock item details.')
  return fields
}

async function getOwnedItem(ctx: QueryCtx | MutationCtx, id: Id<'stockItems'>) {
  const identity = await requireIdentity(ctx)
  const item = await ctx.db.get('stockItems', id)
  if (!item) return null

  const warehouse = await ctx.db.get('warehouses', item.warehouseId)
  return warehouse?.owner === identity.tokenIdentifier ? item : null
}

async function requireAvailableSku(ctx: MutationCtx, warehouseId: Id<'warehouses'>, sku: string) {
  const existing = await ctx.db.query('stockItems')
    .withIndex('by_warehouseId_and_sku', q => q.eq('warehouseId', warehouseId).eq('sku', sku))
    .unique()
  if (existing) throw new ConvexError('That SKU already belongs to another item.')
}

export const list = query({
  args: { warehouseId: v.optional(v.id('warehouses')), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(stockItem),
  handler: async (ctx, { warehouseId, paginationOpts }) => {
    const identity = await requireIdentity(ctx)
    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, warehouseId)
    if (!warehouse) return { page: [], isDone: true, continueCursor: '' }

    return ctx.db.query('stockItems')
      .withIndex('by_warehouseId', q => q.eq('warehouseId', warehouse._id))
      .order('desc')
      .paginate(paginationOpts)
  }
})

export const get = query({
  args: { id: v.id('stockItems') },
  returns: v.union(stockItem, v.null()),
  handler: (ctx, { id }) => getOwnedItem(ctx, id)
})

export const create = mutation({
  args: { warehouseId: v.optional(v.id('warehouses')), item: stockItemFields },
  returns: v.id('stockItems'),
  handler: async (ctx, { warehouseId: selectedId, item }) => {
    const identity = await requireIdentity(ctx)
    const fields = normalizeItem(item)
    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId)
    const warehouseId = warehouse?._id ?? await ctx.db.insert('warehouses', {
      owner: identity.tokenIdentifier, settings: defaultSettings
    })

    await requireAvailableSku(ctx, warehouseId, fields.sku)
    return ctx.db.insert('stockItems', { ...fields, warehouseId })
  }
})

export const update = mutation({
  args: { id: v.id('stockItems'), changes: stockItemFields.partial() },
  returns: v.null(),
  handler: async (ctx, { id, changes }) => {
    const item = await getOwnedItem(ctx, id)
    if (!item) throw new ConvexError('Stock item not found.')

    const { _id, _creationTime, warehouseId, ...current } = item
    const fields = normalizeItem({ ...current, ...changes })
    if (fields.sku !== current.sku) await requireAvailableSku(ctx, warehouseId, fields.sku)
    await ctx.db.patch('stockItems', id, fields)
    return null
  }
})

export const remove = mutation({
  args: { id: v.id('stockItems') },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const item = await getOwnedItem(ctx, id)
    if (item) await ctx.db.delete('stockItems', id)
    return null
  }
})
