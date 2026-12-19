import type { User } from 'firebase/auth'
import type { PaginationResult } from 'convex/server'
import { api } from '../../../convex/_generated/api'
import type { Id } from '../../../convex/_generated/dataModel'
import type { InventoryItem } from '@/inventory'
import type { WarehouseSettings } from '@/warehouse-settings'

export interface SharedWarehouse {
  settings: WarehouseSettings
  items: InventoryItem[]
}

async function warehouseClient(user: User) {
  const url = import.meta.env.PUBLIC_CONVEX_URL
  if (!url) throw new Error('The Convex deployment URL is not configured.')

  const [{ ConvexHttpClient }, token] = await Promise.all([
    import('convex/browser'),
    user.getIdToken()
  ])
  return new ConvexHttpClient(url, { auth: token })
}

export type WarehouseId = Id<'warehouses'>
export interface Warehouse {
  id: WarehouseId
  name?: string
  settings: WarehouseSettings
}

export async function listWarehouses(user: User) {
  const client = await warehouseClient(user)
  const results: Warehouse[] = []
  let cursor: string | null = null
  while (true) {
    const result: PaginationResult<Warehouse> = await client.query(api.warehouses.list, {
      paginationOpts: { numItems: 100, cursor }
    })
    results.push(...result.page)
    if (result.isDone) return results
    cursor = result.continueCursor
  }
}

export async function createWarehouse(user: User, name: string, settings: WarehouseSettings) {
  const client = await warehouseClient(user)
  return client.mutation(api.warehouses.create, { name, settings })
}

export async function getWarehouseSettings(user: User, warehouseId?: WarehouseId): Promise<WarehouseSettings | null> {
  const client = await warehouseClient(user)
  return client.query(api.warehouses.getSettings, { warehouseId })
}

export async function saveWarehouseSettings(user: User, settings: WarehouseSettings, warehouseId?: WarehouseId) {
  const client = await warehouseClient(user)
  await client.mutation(api.warehouses.saveSettings, { warehouseId, settings })
}

export async function listWarehouseViewers(user: User, warehouseId?: WarehouseId): Promise<{ shareId: Id<'warehouses'> | null; viewers: string[] }> {
  const client = await warehouseClient(user)
  return client.query(api.warehouses.listViewers, { warehouseId })
}

export async function inviteWarehouseViewer(user: User, email: string, items: InventoryItem[], warehouseId?: WarehouseId): Promise<Id<'warehouses'>> {
  const client = await warehouseClient(user)
  return client.mutation(api.warehouses.inviteViewer, { warehouseId, email, items })
}

export async function publishWarehouse(user: User, items: InventoryItem[], warehouseId?: WarehouseId) {
  const client = await warehouseClient(user)
  await client.mutation(api.warehouses.publish, { warehouseId, items })
}

export async function revokeWarehouseViewer(user: User, email: string, warehouseId?: WarehouseId) {
  const client = await warehouseClient(user)
  await client.mutation(api.warehouses.revokeViewer, { warehouseId, email })
}

export async function readSharedWarehouse(user: User, shareId: string): Promise<SharedWarehouse | null> {
  const client = await warehouseClient(user)
  return client.query(api.warehouses.readShared, { warehouseId: shareId as Id<'warehouses'> })
}
