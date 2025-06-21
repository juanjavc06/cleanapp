export interface CreateRoleDto {
  name: string
  description?: string
  editable?: boolean
  type?: number
  permissions: string[]
}
