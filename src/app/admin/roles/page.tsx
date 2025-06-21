"use client"

import { useEffect, useState } from 'react'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { RoleDialog } from '@/features/roles/components'
import type { Role } from '@/features/roles/models/role.model'
import { getRoles, deleteRole } from '@/features/roles/services/role.service'

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [currentId, setCurrentId] = useState<string | undefined>()

  const loadRoles = async () => {
    try {
      const data = await getRoles()
      setRoles(data)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadRoles()
  }, [])

  const handleEdit = (id?: string) => {
    setCurrentId(id)
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    await deleteRole(id)
    loadRoles()
  }

  const handleSaved = () => {
    loadRoles()
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Roles</h1>
      <div className="flex justify-end">
        <Button onClick={() => handleEdit(undefined)}>Crear rol</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((role) => (
            <TableRow key={role._id}>
              <TableCell>{role.name}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(role._id)}>
                  Editar
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(role._id)}>
                  Eliminar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <RoleDialog
        open={dialogOpen}
        onOpenChange={(o) => {
          setDialogOpen(o)
          if (!o) setCurrentId(undefined)
        }}
        roleId={currentId}
        onSaved={handleSaved}
      />
    </div>
  )
}
