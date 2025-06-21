"use client"

import { useEffect, useState } from "react"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RoleDialog } from "@/features/roles/components"
import type { Role } from "@/features/roles/models/role.model"
import { getRoles, deleteRole } from "@/features/roles/services/role.service"
import { Pagination } from "@/models/pagination"
import { PaginationLimitSelector, Paginator } from "@/components/ui/paginator"
import { Spin } from "@/components/spin"

import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiDownload,
  FiEdit,
  FiTrash2,
  FiDelete,
} from "react-icons/fi"

export default function RolesPage() {
  const [roles, setRoles] = useState<Pagination<Role>>({
    data: [],
    meta: {
      page: 1,
      limit: 10,
      total: 0,
      pages: 0,
      search: undefined,
      filters: {},
    },
  })

  const [search, setSearch] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [currentId, setCurrentId] = useState<string | undefined>()

  const loadRoles = async ({
    _search = false
  } = {}) => {
    try {
      if (!_search) setLoading(true)
      const data = await getRoles({
        ...roles.meta,
        search
      })
      setRoles(data)
    } catch (e) {
      console.error(e)
    } finally {
      if (!_search) setLoading(false)
    }
  }

  useEffect(() => {
    loadRoles()
  }, [roles.meta.page, roles.meta.limit])

  useEffect(() => {
    loadRoles({ _search: true })
  }, [search])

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

  const goToPage = (page: number) => {
    setRoles((prev) => ({
      ...prev,
      meta: { ...prev.meta, page },
    }))
  }

  const changeLimit = (limit: number) => {
    setRoles((prev) => ({
      ...prev,
      meta: { ...prev.meta, limit, page: 1 },
    }))
  }

  return (
    <Spin spinning={loading} fullscreen>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Roles</h1>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Buscar roles..."
              value={search ?? ""}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button
              variant="outline"
              onClick={() => {
                setSearch("")
                setRoles((prev) => ({
                  ...prev,
                  meta: { ...prev.meta, page: 1 }
                }))
              }}
            >
              <FiTrash2 />
            </Button>
            <Button variant="outline" onClick={() => console.log("Filtrar")}>
              <FiFilter className="mr-2" />
              Filtros
            </Button>
            <Button variant="outline" onClick={() => console.log("Exportar CSV")}>
              <FiDownload className="mr-2" />
              Exportar
            </Button>
          </div>
          {/* <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Buscar roles..."
              value={search ?? ""}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button variant="outline" onClick={() => console.log("Filtrar")}>
              <FiFilter className="mr-2" />
              Filtros
            </Button>
            <Button variant="outline" onClick={() => console.log("Exportar CSV")}>
              <FiDownload className="mr-2" />
              Exportar
            </Button>
          </div> */}

          <Button onClick={() => handleEdit(undefined)}>
            <FiPlus className="mr-2" />
            Crear rol
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.data.map((role) => (
              <TableRow key={role._id}>
                <TableCell>{role.name}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(role._id)}
                  >
                    <FiEdit className="mr-1" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(role._id)}
                  >
                    <FiTrash2 className="mr-1" />
                    Eliminar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex justify-between">
          <PaginationLimitSelector
            value={roles.meta.limit}
            onChange={changeLimit}
          />
          <Paginator
            className="justify-end"
            meta={roles.meta}
            onChangePage={goToPage}
          />
        </div>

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
    </Spin>
  )
}
