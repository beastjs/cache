import { ConvexError, type Infer } from 'convex/values'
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

export function ownedWarehouse(ctx: QueryCtx | MutationCtx, owner: string) {
  return ctx.db.query('warehouses').withIndex('by_owner', q => q.eq('owner', owner)).unique()
}
