import { fetcher } from "@/lib/fetcher"
import type { Project } from "@/features/projects/models/project.model"
import type { Pagination, PaginationMeta } from "@/models/pagination"

export async function getProjects(
  meta: PaginationMeta
): Promise<Pagination<Project>> {
  delete meta.pages
  delete meta.total
  return await fetcher('/projects', {
    method: 'POST',
    body: meta,
  })
}

export async function createProject(payload: FormData | Partial<Project>): Promise<Project> {
  return await fetcher('/projects/create', {
    method: 'POST',
    body: payload,
  })
}

export async function updateProject(id: string, payload: FormData | Partial<Project>): Promise<Project> {
  return await fetcher(`/projects/${id}`, {
    method: 'PUT',
    body: payload,
  })
}

export async function deleteProject(id: string): Promise<Project> {
  return await fetcher(`/projects/${id}`, {
    method: 'DELETE',
  })
}