import { fetcher } from '@/lib/fetcher'
import type { ProjectCategory } from '../models/project-category.model'

export async function listProjectCategories(): Promise<ProjectCategory[]> {
  return await fetcher('/project-categories', { method: 'GET' })
}

export async function createProjectCategory(payload: Partial<ProjectCategory>): Promise<ProjectCategory> {
  return await fetcher('/project-categories', { method: 'POST', body: payload })
}

export async function updateProjectCategory(id: string, payload: Partial<ProjectCategory>): Promise<ProjectCategory> {
  return await fetcher(`/project-categories/${id}`, { method: 'PUT', body: payload })
}

export async function deleteProjectCategory(id: string): Promise<{ ok: boolean }> {
  return await fetcher(`/project-categories/${id}`, { method: 'DELETE' })
}
