// features/users/services/user.service.ts
import { fetcher } from "@/lib/fetcher"
import type { User } from "@/features/users/models/user.model"
import type { Pagination, PaginationMeta } from "@/models/pagination"

export async function getUsers(meta: PaginationMeta): Promise<Pagination<User>> {
  delete meta.pages
  delete meta.total
  return await fetcher('/users', {
    method: 'POST',
    body: meta,
  })
}

export async function getUserById(id: string): Promise<User> {
  return await fetcher(`/users/${id}`, { method: "GET" })
}

export async function createUser(payload: Partial<User>): Promise<User> {
  return await fetcher("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function updateUser(id: string, payload: Partial<User>): Promise<User> {
  return await fetcher(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
}

export async function deleteUser(id: string): Promise<User> {
  return await fetcher(`/users/${id}`, {
    method: "DELETE" })
}

export async function uploadAvatar(id: string | undefined, file: File): Promise<User> {
  const formData = new FormData()
  formData.append("avatar", file)

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}/avatar`, {
    method: "PUT",
    body: formData,
    credentials: "include",
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
    },
  })

  if (!res.ok) throw new Error("Error al subir avatar")
  return await res.json()
}

export async function sendRecoveryEmail(email: string): Promise<any> {
  return await fetcher("/users/recovery-password", {
    method: "PUT",
    body: JSON.stringify({ email }),
  })
}

export async function exportUsers(
  format: 'csv' | 'xls' | 'pdf',
  meta: PaginationMeta,
): Promise<Blob> {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/export/${format}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(meta),
    })

  if (!res.ok) throw new Error('Error al exportar usuarios')
  return await res.blob()
}
