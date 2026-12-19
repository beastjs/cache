import { ConvexError, type Infer } from 'convex/values'
import type { Id } from './_generated/dataModel'
import type { MutationCtx, QueryCtx } from './_generated/server'
import type { warehouseSettings } from './warehouseValidators'

export const defaultSettings: Infer<typeof warehouseSettings> = {
  type: 'General storage', currency: 'USD', address: ''
}

export async function requireIdentity(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity()
  if (!identity) throw new ConvexError('Sign in to manage your warehouse.')
  return identity
}

export async function ownedWarehouse(ctx: QueryCtx | MutationCtx, owner: string, id?: Id<'warehouses'>) {
  if (id) {
    const warehouse = await ctx.db.get('warehouses', id)
    if (warehouse?.owner !== owner) throw new ConvexError('Warehouse not found.')
    return warehouse
  }
  // The original warehouse remains the default for legacy clients and bookmarks.
  return ctx.db.query('warehouses').withIndex('by_owner', q => q.eq('owner', owner)).first()
}
