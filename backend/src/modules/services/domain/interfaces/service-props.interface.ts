export interface ServiceProps {
  _id?: string
  categoryId: string
  key: string
  name: string
  basePrice: number
  durationMinutes: number
  extras?: Array<{ key: string; name: string; price: number }>
  active?: boolean
}

export interface ServiceUpdateProps {
  categoryId?: string
  key?: string
  name?: string
  basePrice?: number
  durationMinutes?: number
  extras?: Array<{ key: string; name: string; price: number }>
  active?: boolean
}
