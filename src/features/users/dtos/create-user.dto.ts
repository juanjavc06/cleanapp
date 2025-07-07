export interface CreateUserDto {
  name: string
  description?: string
  editable?: boolean
  type?: number
  permissions: string[]
}
