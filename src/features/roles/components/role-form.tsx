"use client"

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Role } from '../models/role.model'

const schema = z.object({
  name: z.string().min(5, { message: 'El nombre debe ser mayor a 5 caracteres' }),
  description: z.string().optional(),
})

export type RoleFormData = z.infer<typeof schema>

interface RoleFormProps {
  role?: Role | null
  onSubmit: (data: RoleFormData) => void | Promise<void>
  loading?: boolean
}

export function RoleForm({ role, onSubmit, loading }: RoleFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RoleFormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (role) {
      reset({
        name: role.name,
        description: role.description ?? '',
      })
    } else {
      reset({ name: '', description: '' })
    }
  }, [role, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium">Nombre</label>
        <Input id="name" {...register('name')} />
        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
      </div>
      <div className="grid gap-2">
        <label htmlFor="description" className="text-sm font-medium">Descripción</label>
        <Input id="description" {...register('description')} />
        {errors.description && <span className="text-xs text-red-500">{errors.description.message}</span>}
      </div>
      <Button type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Guardar'}</Button>
    </form>
  )
}
