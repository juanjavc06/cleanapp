"use client"

import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Role } from '../models/role.model'
import { RoleForm, RoleFormData } from './role-form'
import { createRole, getRoleById, updateRole } from '../services/role.service'
import type { CreateRoleDto, UpdateRoleDto } from '../dtos'

interface RoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleId?: string
  onSaved?: (role: Role) => void
}

export function RoleDialog({ open, onOpenChange, roleId, onSaved }: RoleDialogProps) {
  const [role, setRole] = useState<Role | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && roleId) {
      getRoleById(roleId).then(setRole).catch(console.error)
    } else if (open) {
      setRole(null)
    }
  }, [open, roleId])

  const handleSubmit = async (data: RoleFormData) => {
    setLoading(true)
    try {
      let saved: Role
      if (roleId) {
        saved = await updateRole(roleId, data as UpdateRoleDto)
      } else {
        saved = await createRole({ ...(data as CreateRoleDto), permissions: [] })
      }
      onSaved?.(saved)
      onOpenChange(false)
    } catch (e) { 
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{roleId ? 'Editar rol' : 'Crear rol'}</DialogTitle>
        </DialogHeader>
        <RoleForm role={role} onSubmit={handleSubmit} loading={loading} />
      </DialogContent>
    </Dialog>
  )
}
