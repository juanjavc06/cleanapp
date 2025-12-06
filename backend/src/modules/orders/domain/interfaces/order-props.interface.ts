export type OrderStatus = 'draft' | 'requested' | 'assigned' | 'in_progress' | 'done' | 'canceled'

export interface OrderProps {
  _id?: string
  clientId: string
  agentId?: string
  serviceId: string
  schedule: { start: Date; end?: Date }
  location?: { address: string; lat?: number; lng?: number }
  price: { base: number; extras?: Array<{ key: string; price: number }>; total: number }
  status: OrderStatus
  notes?: string
}

export interface OrderUpdateProps {
  agentId?: string
  schedule?: { start: Date; end?: Date }
  location?: { address: string; lat?: number; lng?: number }
  price?: { base?: number; extras?: Array<{ key: string; price: number }>; total?: number }
  status?: OrderStatus
  notes?: string
}
