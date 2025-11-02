"use client"

import { useEffect, useMemo, useState } from "react"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PaginationLimitSelector, Paginator } from "@/components/ui/paginator"
import { Spin } from "@/components/spin"
import { FiFilter, FiDownload, FiUserPlus, FiEdit, FiTrash } from "react-icons/fi"

import { usePagination } from "@/hooks/use-pagination"
import type { FilterDefinition, FilterComponentProps } from "@/features/filters/models/filter-definition"
import type { User } from "@/features/users/models/user.model"
import { getUsers, exportUsers } from "@/features/users/services/user.service"
import { z } from "zod"
import { UserDialog } from "@/features/users/components"
import { MdOutlinePassword } from "react-icons/md";
import { Tooltip, TooltipContent, TooltipTrigger, } from "@/components/ui/tooltip"

import { AvatarUser } from "@/features/users/components/avatar-user"

import { useControls } from "@/features/filters/hooks/use-controls"
import { FilterSortBadgeList } from "@/features/filters/components/FilterSortsBadgeList"
import { FilterDrawer, FilterSelect, FilterDateRange } from "@/features/filters"
import { FilterRole } from "@/features/users/components/filter-role"

export default function UsuariosPage() {
  const {
    pagination,
    setPagination,
    updateMetaData,
    setFilter
  } = usePagination<User>()

  const {

    controls,
    removeControl,
    setFilterControl,

  } = useControls({
    onFilterChange: (key, value) => {

      console.log({ key, value })
      setPagination((prev) => ({
        ...prev,
        meta: {
          ...prev.meta,
          filters: {
            ...prev.meta.filters,
            [key]: value === undefined ? undefined : value,
            [key]: value === undefined ? undefined : value
          }
        }
      }))
    },

    onSortChange: (key, direction) => {
      setPagination((prev) => {
        const newSorts = direction === undefined
          ? prev.meta.sorts.filter(s => Object.keys(s)[0] !== key)
          : [...prev.meta.sorts.filter(s => Object.keys(s)[0] !== key), { [key]: direction }]

        return {
          ...prev,
          meta: {
            ...prev.meta,
            sorts: newSorts,
          }
        }
      })
    }
  })

  const { sorts, filters } = pagination.meta

  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState<string | undefined>()

  const [dialogUserOpen, setDialogUserOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [search, setSearch] = useState<string | undefined>()


  const filterSchema = z.object({
    active: z.boolean().optional(),
    rol_id: z.string().optional(),
    dateRange: z
      .object({ from: z.date().optional(), to: z.date().optional() })
      .optional(),
  })

  const filterDefinitions: FilterDefinition[] = useMemo(
    () => [
      {
        key: "active",
        label: "Estatus",
        value: pagination.meta.filters?.active,
        component: (p: FilterComponentProps<boolean>) => (
          <FilterSelect<boolean>
            value={p.value}
            onChange={p.onChange}
            placeholder="Seleccione"
            allowClear
            options={[
              { labelName: "Activos", value: true },
              { labelName: "Inactivos", value: false },
            ]}
          />
        ),
      } as FilterDefinition<boolean>,

      
      {
        key: "rol_id",
        label: "Rol",
        value: pagination.meta.filters?.rol_id,
        component: (p: FilterComponentProps<string>) => (
          <FilterRole value={p.value} onChange={p.onChange} />
        ),
      } as FilterDefinition<string>,


      {
        key: "dateRange",
        label: "Fechas",
        value: pagination.meta.filters?.dateRange,
        component: (p: FilterComponentProps<any>) => (
          <FilterDateRange value={p.value} onChange={p.onChange} />
        ),
        cleanValueCondition: (v: any) => !v?.from && !v?.to,
      } as FilterDefinition<any>,
    ],
    [pagination.meta.filters]
  )



  const loadUsers = async () => {
    try {
      setLoading(true)
      await loadUsersData()
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const loadUsersData = async () => {
    const data = await getUsers(pagination.meta)
    setPagination(
      {
        ...pagination,
        data: data.data,
        meta: {
          ...pagination.meta, ...data.meta
        }
      })
  }

  useEffect(() => {
    const timeout = setTimeout(() => loadUsersData(), 300)
    return () => clearTimeout(timeout)
  }, [search])


  useEffect(() => {
    loadUsers()
  }, [controls])

  const handleSort = (key: string) => {
    // const current = pagination.meta.sorts?.find((s) => Object.prototype.hasOwnProperty.call(s, key))
    // const currentDirection = current ? current[key] : undefined
    // const direction = currentDirection === undefined ? 1 : currentDirection === 1 ? -1 : undefined
    // setSort(key, direction, key)
  }

  const handleFilterChange = (filter: FilterDefinition) => {
    setFilter(filter.key, filter.value)
    setFilterControl(filter)

  }

  const handleExport = async (format: 'csv' | 'xls' | 'pdf') => {
    try {
      const blob = await exportUsers(format, pagination.meta)
      const ext = format === 'xls' ? 'xls' : format
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `usuarios.${ext}`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <Spin spinning={loading} fullscreen>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Usuarios</h1>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Buscar usuarios..."
              value={search}
              onChange={(e) => {
                // setPagination({ search: e.target.value })
                // setSearch(e.target.value)
              }}
              className="w-full sm:w-64"
              suffix={<Button variant="ghost" />}
            />
            <Button variant="outline" onClick={() => setDrawerOpen(true)}>
              <FiFilter className="mr-2" />
              Filtros
            </Button>
            <Button variant="outline" onClick={() => handleExport('csv')}>
              <FiDownload className="mr-2" />
              Exportar
            </Button>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="outline" onClick={() => setDialogUserOpen(true)}>
              <FiUserPlus className="mr-2" />
              Agregar Usuario
            </Button>
          </div>
        </div>
        <FilterSortBadgeList
          controls={controls}
          onRemove={removeControl}
          onChange={handleFilterChange}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort('name')}
              >
                Nombre
                {sorts ? (sorts['name'] === 'asc' ? ' ▲' : sorts['name'] === 'desc' ? ' ▼' : '') : ''}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort('familyName')}
              >
                Apellido
                {sorts ? (sorts['familyName'] === 'asc' ? ' ▲' : sorts['familyName'] === 'desc' ? ' ▼' : '') : ''}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort('email')}
              >
                Email
                {sorts ? (sorts['email'] === 'asc' ? ' ▲' : sorts['email'] === 'desc' ? ' ▼' : '') : ''}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort('active')}
              >
                Estatus
                {sorts ? (sorts['active'] === 'asc' ? ' ▲' : sorts['active'] === 'desc' ? ' ▼' : '') : ''}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none text-end"
                onClick={() => handleSort('active')}
              >
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.data.map((u) => (
              <TableRow key={u._id}>
                <TableCell>
                  <AvatarUser user={u} />
                </TableCell>
                <TableCell>
                  {u.name}
                </TableCell>
                <TableCell>{u.familyName}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>{u.active ? "Activo" : "Inactivo"}</TableCell>
                <TableCell className="flex gap-2 justify-end">
                  <Tooltip >
                    <TooltipContent >
                      Editar el Usuario
                    </TooltipContent>
                    <TooltipTrigger>
                      <Button
                        onClick={() => {
                          setDialogUserOpen(true);
                          setUserId(u._id)
                        }}
                        variant="outline" size="icon" className="size-8">
                        <FiEdit />
                      </Button></TooltipTrigger>
                  </Tooltip>

                  <Tooltip >
                    <TooltipTrigger>
                      <Button variant="outline" size="icon" className="size-8">
                        <MdOutlinePassword />
                      </Button></TooltipTrigger>
                    <TooltipContent >
                      Recuperar la Contraseña
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip >
                    <TooltipTrigger>
                      <Button variant="outline" size="icon" className="size-8">
                        <FiTrash />
                      </Button></TooltipTrigger>
                    <TooltipContent >
                      Eliminar el Usuario
                    </TooltipContent>
                  </Tooltip>
                  {/* 
                  <Button variant="outline" size="icon" className="size-8">
                    <FiEdit />
                  </Button> */}

                  {/* <Button
                    variant="outline"
                    size="sm"
                    className="rounded-sm"

                    title="Editar usuario"
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-sm"
                    onClick={() => handleExport('csv')}
                    title="Exportar usuario"
                  >
                    <FiUserPlus />
                  </Button> */}
                </TableCell>


              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex justify-between">
          <PaginationLimitSelector value={pagination.meta.limit} onChange={limit => updateMetaData({ limit: limit })} />
          <Paginator className="justify-end" meta={pagination.meta} onChangePage={page => updateMetaData({ page: page })} />
        </div>
        <FilterDrawer
          title="Filtros"
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          filters={filterDefinitions}
          schema={filterSchema}
          onChange={handleFilterChange}
          onClear={() => {
            // throw new Error("Function not implemented.")
          }}
        />
        <UserDialog
          open={dialogUserOpen}
          onOpenChange={() => {
            setDialogUserOpen(false)
            setUserId(undefined)
          }}
          userId={userId}
          onSaved={(user: User) => {
            loadUsers()
            setDialogUserOpen(false)

          }}
        />

      </div>
    </Spin>
  )
}
