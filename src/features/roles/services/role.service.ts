import { fetcher } from '@/lib/fetcher'
import type { Role } from '../models/role.model'
import type { CreateRoleDto, UpdateRoleDto } from '../dtos'
import { Pagination, PaginationMeta } from '@/models/pagination'


export async function getRoles(params: PaginationMeta): Promise<Pagination<Role>> {
  delete params.pages;
  delete params.total;

  return await fetcher('/roles', {
    method: 'GET',
    params: params
  });
}

export async function getRoleById(id: string): Promise<Role> {
  return await fetcher(`/roles/${id}`, { method: 'GET' })
}

export async function createRole(payload: CreateRoleDto): Promise<Role> {
  return await fetcher('/roles', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateRole(id: string, payload: UpdateRoleDto): Promise<Role> {
  return await fetcher(`/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteRole(id: string): Promise<Role> {
  return await fetcher(`/roles/${id}`, { method: 'DELETE' })
}

export async function getPermissions(): Promise<any> {
  return await fetcher('/roles/permissions', { method: 'GET' })
}
