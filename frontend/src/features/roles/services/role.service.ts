import { fetcher } from '@/lib/fetcher'
import type { Role } from '../models/role.model'
import type { CreateRoleDto, UpdateRoleDto } from '../dtos'
import { Pagination, PaginationMeta } from '@/models/pagination'


export async function getRoles(body: PaginationMeta): Promise<Pagination<Role>> {
  delete body.pages;
  delete body.total;

  return await fetcher('/roles', {
    method: 'POST',
    body: body
  });
}

export async function getRoleById(id: string): Promise<Role> {
  
  return await fetcher(`/roles/${id}`, { method: 'GET' })
}

export async function createRole(payload: CreateRoleDto): Promise<Role> {

  payload.type = 1;
  return await fetcher('/roles/create', {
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

      // const { data } = await api.get('/roles/permissions');

export async function getPermissions(): Promise<any> {
  return await fetcher('/roles/permissions', { method: 'GET' })
}
