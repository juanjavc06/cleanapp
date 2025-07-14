// features/users/services/user.service.ts
import { fetcher } from "@/lib/fetcher"
import type { User } from "@/features/users/models/user.model"
import type { FileModel } from "@/models/file"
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
  const formData = new FormData()

  if (payload.name) formData.append("name", payload.name)
  if (payload.familyName) formData.append("familyName", payload.familyName)

  if (payload.email) formData.append("email", payload.email)
  if (payload.password) formData.append("password", payload.password)

  if (payload.color) formData.append("color", payload.color)
  if (typeof payload.active === "boolean") formData.append("active", String(payload.active))

  if (payload.rol_id) formData.append("rol_id", payload.rol_id)

  // Subir avatar si existe
  if (payload.avatar) {
    formData.append("avatar", payload.avatar)
  }

  return await fetcher("/users/create", {
    method: "POST",
    body: formData,
  })
}


export async function updateUser(id: string, payload: Partial<User>, avatar?: File): Promise<User> {


  const formData = new FormData()

  if (payload.name) formData.append("name", payload.name)
  if (payload.familyName) formData.append("familyName", payload.familyName)

  if (payload.email) formData.append("email", payload.email)
  if (payload.password) formData.append("password", payload.password)

  if (payload.color) formData.append("color", payload.color)
  if (typeof payload.active === "boolean") formData.append("active", String(payload.active))

  if (payload.rol_id) formData.append("rol_id", payload.rol_id)

  // Subir avatar si existe
  if (payload.avatar) {
    if (payload.avatar instanceof File)
      formData.append("avatar", payload.avatar)
    else if (payload.avatar._id)
      formData.append("avatar", JSON.stringify(payload.avatar))
  }

  return await fetcher(`/users/${id}`, {
    method: "PUT",
    body: formData,
  })
}

export async function deleteUser(id: string): Promise<User> {
  return await fetcher(`/users/${id}`, {
    method: "DELETE"
  })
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
