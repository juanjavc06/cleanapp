export interface ServiceCategoryProps {
  _id?: string
  key: string
  name: string
  description?: string
  active?: boolean
}

export interface ServiceCategoryUpdateProps {
  key?: string
  name?: string
  description?: string
  active?: boolean
}
