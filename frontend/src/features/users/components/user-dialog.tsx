"use client"

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'

import type { User } from '../models/user.model'
import { UserForm, UserFormData } from './user-form'
import {
  createUser,
  getUserById,
  updateUser
} from '../services/user.service'

import type { CreateUserDto, UpdateUserDto } from '../dtos'
import { getRoles } from '@/features/roles/services/role.service' // Asumiendo que tienes este método
import type { Role } from '@/features/roles/models/role.model'


import { toast } from "sonner"
import { showError } from '@/components/showError'


interface UserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId?: string
  onSaved?: (user: User) => void
}

export function UserDialog({
  open,
  onOpenChange,
  userId,
  onSaved
}: UserDialogProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && userId) {
      getUserById(userId).then(setUser).catch(console.error)
    } else if (open) {
      setUser(null)
    }
  }, [open, userId])


  const handleSubmit = async (data: UserFormData) => {

    console.log("DATA", data)
    setLoading(true)
    try {
      let saved: User

      if (userId)  saved = await updateUser(userId, data as UpdateUserDto)
      else saved = await createUser(data as CreateUserDto)

      if (onSaved) onSaved!(saved);      
    } catch (e) {
      toast.error(showError(e));
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent >
        <DialogHeader>
          <DialogTitle>{userId ? 'Editar usuario' : 'Crear usuario'}</DialogTitle>
        </DialogHeader>
        <UserForm user={user} onSubmit={handleSubmit} loading={loading} />
      </DialogContent>
    </Dialog>
  )
}
