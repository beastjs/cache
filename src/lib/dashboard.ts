import { createContext, useContext } from 'octane'
import type { User } from 'firebase/auth'
import type { WarehouseId } from './convex/warehouse'
import type { WarehouseSettings } from '@/warehouse-settings'

// The main warehouse can exist locally before its first save.
export interface DashboardWarehouse {
  id?: WarehouseId
  name: string
  settings?: WarehouseSettings
}

interface DashboardState {
  user: User
  warehouses: DashboardWarehouse[]
  active: DashboardWarehouse
  failed: boolean
  retry: () => void
  onAdd: () => void
  onSave: (settings: WarehouseSettings) => void
}

export const DashboardContext = createContext<DashboardState | null>(null)

export function useDashboard() {
  const state = useContext(DashboardContext)
  if (!state) throw new Error('Dashboard route rendered outside the dashboard.')
  return state
}
