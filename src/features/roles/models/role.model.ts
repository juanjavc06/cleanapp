export interface Role {
  _id: string
  name: string
  description?: string
  type: number
  editable: boolean
  permissions?: string[]
}
