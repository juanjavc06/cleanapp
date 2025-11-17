export interface ProjectCategory {
  _id: string
  name: string
  slug: string
  description?: string
  viewType?: 'marketing' | 'ecommerce' | 'portfolio' | 'landing' | 'blog' | 'saas' | 'custom'
  active: boolean
  createdAt: string
  updatedAt: string
}
