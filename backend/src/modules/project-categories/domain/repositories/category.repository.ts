import { FilterQuery } from 'mongoose'

export abstract class ProjectCategoryRepository {
  abstract create(data: Partial<ProjectCategory>): Promise<ProjectCategory>
  abstract findAll(filter?: FilterQuery<ProjectCategory>): Promise<ProjectCategory[]>
  abstract findById(id: string): Promise<ProjectCategory | null>
  abstract update(id: string, data: Partial<ProjectCategory>): Promise<ProjectCategory | null>
  abstract delete(id: string): Promise<void>
}

export interface ProjectCategory {
  _id: string
  name: string
  slug: string
  description?: string
  viewType?: 'marketing' | 'ecommerce' | 'portfolio' | 'landing' | 'blog' | 'saas' | 'custom'
  templateProjectId?: string
  active: boolean
  createdAt: Date
  updatedAt: Date
}
