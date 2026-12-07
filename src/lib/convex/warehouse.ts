import type { User } from 'firebase/auth'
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

export async function getWarehouseSettings(user: User): Promise<WarehouseSettings | null> {
  const client = await warehouseClient(user)
  return client.query(api.warehouses.getSettings)
}

export async function saveWarehouseSettings(user: User, settings: WarehouseSettings) {
  const client = await warehouseClient(user)
  await client.mutation(api.warehouses.saveSettings, { settings })
}

export async function listWarehouseViewers(user: User): Promise<{ shareId: Id<'warehouses'> | null; viewers: string[] }> {
  const client = await warehouseClient(user)
  return client.query(api.warehouses.listViewers)
}

export async function inviteWarehouseViewer(user: User, email: string, items: InventoryItem[]): Promise<Id<'warehouses'>> {
  const client = await warehouseClient(user)
  return client.mutation(api.warehouses.inviteViewer, { email, items })
}

export async function publishWarehouse(user: User, items: InventoryItem[]) {
  const client = await warehouseClient(user)
  await client.mutation(api.warehouses.publish, { items })
}

export async function revokeWarehouseViewer(user: User, email: string) {
  const client = await warehouseClient(user)
  await client.mutation(api.warehouses.revokeViewer, { email })
}

export async function readSharedWarehouse(user: User, shareId: string): Promise<SharedWarehouse | null> {
  const client = await warehouseClient(user)
  return client.query(api.warehouses.readShared, { warehouseId: shareId as Id<'warehouses'> })
}
