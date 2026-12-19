import { paginationOptsValidator, paginationResultValidator } from 'convex/server'
import { ConvexError, v, type Infer } from 'convex/values'
import type { Id } from './_generated/dataModel'
import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server'
import { defaultSettings, ownedWarehouse, requireIdentity } from './warehouseAccess'
import { hasValidStockItemFields, inventoryItem, warehouseSettings } from './warehouseValidators'

type Settings = Infer<typeof warehouseSettings>
type Item = Infer<typeof inventoryItem>

const maxPublishedItems = 1000
const maxViewers = 1000

function warehouseViewers(ctx: QueryCtx | MutationCtx, warehouseId: Id<'warehouses'>) {
  return ctx.db.query('warehouseViewers')
    .withIndex('by_warehouseId_and_email', q => q.eq('warehouseId', warehouseId))
}

function warehouseViewer(ctx: QueryCtx | MutationCtx, warehouseId: Id<'warehouses'>, email: string) {
  return ctx.db.query('warehouseViewers')
    .withIndex('by_warehouseId_and_email', q => q.eq('warehouseId', warehouseId).eq('email', email)).unique()
}

function publishedInventory(ctx: QueryCtx | MutationCtx, warehouseId: Id<'warehouses'>) {
  return ctx.db.query('publishedInventory')
    .withIndex('by_warehouseId_and_position', q => q.eq('warehouseId', warehouseId))
}

function normalizeEmail(value: string) {
  const email = value.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) {
    throw new ConvexError('Enter a valid viewer email address.')
  }
  return email
}

function validateInventory(items: Item[]) {
  if (items.length > maxPublishedItems) {
    throw new ConvexError(`Publish up to ${maxPublishedItems} items at a time.`)
  }
  const ids = new Set<string>()
  const skus = new Set<string>()
  for (const item of items) {
    const sku = item.sku.trim().toUpperCase()
    if (!item.id.trim() || item.id.length > 128 || ids.has(item.id)
      || !hasValidStockItemFields(item) || skus.has(sku)
      || !Number.isSafeInteger(item.createdAt) || item.createdAt < 0) {
      throw new ConvexError('The inventory contains an invalid item.')
    }
    ids.add(item.id)
    skus.add(sku)
  }
}

async function publishInventory(ctx: MutationCtx, warehouseId: Id<'warehouses'>, settings: Settings, items: Item[]) {
  validateInventory(items)
  const previous = await publishedInventory(ctx, warehouseId).take(maxPublishedItems)
  for (const row of previous) await ctx.db.delete('publishedInventory', row._id)
  for (const [position, item] of items.entries()) {
    await ctx.db.insert('publishedInventory', { warehouseId, position, item })
  }
  await ctx.db.patch('warehouses', warehouseId, { publishedSettings: settings })
}

const scope = { warehouseId: v.optional(v.id('warehouses')) }

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(v.object({
    id: v.id('warehouses'), name: v.optional(v.string()), settings: warehouseSettings
  })),
  handler: async (ctx, { paginationOpts }) => {
    const identity = await requireIdentity(ctx)
    const result = await ctx.db.query('warehouses')
      .withIndex('by_owner', q => q.eq('owner', identity.tokenIdentifier))
      .paginate(paginationOpts)
    return { ...result, page: result.page.map(({ _id, name, settings }) => ({ id: _id, name, settings })) }
  }
})

function normalizeSettings(settings: Settings) {
  const next = { ...settings, type: settings.type.trim(), address: settings.address.trim() }
  if (!next.type || next.type.length > 80 || next.address.length > 500) {
    throw new ConvexError('Enter a warehouse type and an address of up to 500 characters.')
  }
  return next
}

export const create = mutation({
  args: { name: v.string(), settings: warehouseSettings },
  returns: v.id('warehouses'),
  handler: async (ctx, args) => {
    const { tokenIdentifier: owner } = await requireIdentity(ctx)
    const name = args.name.trim()
    if (!name || name.length > 80) throw new ConvexError('Enter a warehouse name of up to 80 characters.')
    const settings = normalizeSettings(args.settings)
    if (!await ownedWarehouse(ctx, owner)) {
      await ctx.db.insert('warehouses', { owner, settings: defaultSettings })
    }
    return ctx.db.insert('warehouses', { owner, name, settings })
  }
})

export const getSettings = query({
  args: scope,
  returns: v.union(warehouseSettings, v.null()),
  handler: async (ctx, { warehouseId: selectedId }) => {
    const identity = await requireIdentity(ctx)
    return (await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId))?.settings ?? null
  }
})

export const saveSettings = mutation({
  args: { ...scope, settings: warehouseSettings },
  returns: v.null(),
  handler: async (ctx, { warehouseId: selectedId, settings }) => {
    const identity = await requireIdentity(ctx)
    const next = normalizeSettings(settings)
    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId)
    if (warehouse) await ctx.db.patch('warehouses', warehouse._id, { settings: next })
    else await ctx.db.insert('warehouses', { owner: identity.tokenIdentifier, settings: next })
    return null
  }
})

export const listViewers = query({
  args: scope,
  returns: v.object({ shareId: v.union(v.id('warehouses'), v.null()), viewers: v.array(v.string()) }),
  handler: async (ctx, { warehouseId: selectedId }) => {
    const identity = await requireIdentity(ctx)
    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId)
    if (!warehouse?.publishedSettings) return { shareId: null, viewers: [] }

    const viewers = await warehouseViewers(ctx, warehouse._id).take(maxViewers)
    return { shareId: warehouse._id, viewers: viewers.map(viewer => viewer.email) }
  }
})

export const inviteViewer = mutation({
  args: { ...scope, email: v.string(), items: v.array(inventoryItem) },
  returns: v.id('warehouses'),
  handler: async (ctx, { warehouseId: selectedId, email, items }) => {
    const identity = await requireIdentity(ctx)
    const viewerEmail = normalizeEmail(email)
    if (viewerEmail === identity.email?.trim().toLowerCase()) {
      throw new ConvexError('Enter a different viewer email address.')
    }

    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId)
    const warehouseId = warehouse?._id ?? await ctx.db.insert('warehouses', {
      owner: identity.tokenIdentifier, settings: defaultSettings
    })
    const existing = await warehouseViewer(ctx, warehouseId, viewerEmail)
    if (existing) return warehouseId

    const viewers = await warehouseViewers(ctx, warehouseId).take(maxViewers)
    if (viewers.length === maxViewers) throw new ConvexError(`Invite up to ${maxViewers} viewers.`)

    if (!warehouse?.publishedSettings) {
      await publishInventory(ctx, warehouseId, warehouse?.settings ?? defaultSettings, items)
    }
    await ctx.db.insert('warehouseViewers', { warehouseId, email: viewerEmail })
    return warehouseId
  }
})

export const publish = mutation({
  args: { ...scope, items: v.array(inventoryItem) },
  returns: v.null(),
  handler: async (ctx, { warehouseId: selectedId, items }) => {
    const identity = await requireIdentity(ctx)
    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId)
    if (!warehouse?.publishedSettings) throw new ConvexError('Invite a viewer before publishing inventory.')
    await publishInventory(ctx, warehouse._id, warehouse.settings, items)
    return null
  }
})

export const revokeViewer = mutation({
  args: { ...scope, email: v.string() },
  returns: v.null(),
  handler: async (ctx, { warehouseId: selectedId, email }) => {
    const identity = await requireIdentity(ctx)
    const viewerEmail = normalizeEmail(email)
    const warehouse = await ownedWarehouse(ctx, identity.tokenIdentifier, selectedId)
    if (!warehouse) return null

    const viewer = await warehouseViewer(ctx, warehouse._id, viewerEmail)
    if (viewer) await ctx.db.delete('warehouseViewers', viewer._id)
    return null
  }
})

export const readShared = query({
  args: { warehouseId: v.id('warehouses') },
  returns: v.union(v.object({ settings: warehouseSettings, items: v.array(inventoryItem) }), v.null()),
  handler: async (ctx, { warehouseId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const warehouse = await ctx.db.get('warehouses', warehouseId)
    if (!warehouse?.publishedSettings) return null
    if (warehouse.owner !== identity.tokenIdentifier) {
      const email = identity.email?.trim().toLowerCase()
      if (identity.emailVerified !== true || !email || !await warehouseViewer(ctx, warehouseId, email)) return null
    }

    const rows = await publishedInventory(ctx, warehouseId).take(maxPublishedItems)
    return { settings: warehouse.publishedSettings, items: rows.map(row => row.item) }
  }
})
