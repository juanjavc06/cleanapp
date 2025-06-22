"use client"

import { useEffect, useMemo, useState } from "react"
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
import { PaginationLimitSelector, Paginator } from "@/components/ui/paginator"
import { Spin } from "@/components/spin"
import { FiFilter, FiDownload } from "react-icons/fi"

import { usePaginationFiltersSort } from "@/hooks/use-pagination-filters-sort"
import { FilterSortBadgeList } from "@/components/FiltersBadgeList"
import { FilterDrawer, FilterSelect } from "@/components/filters"
import type { FilterDefinition, FilterComponentProps } from "@/models/filter-definition"

import type { User } from "@/features/users/models/user.model"
import { getUsers, exportUsers } from "@/features/users/services/user.service"

import { z } from "zod"

export default function UsuariosPage() {
  const {
    valueUpdated,
    pagination,
    setPagination,
    controls,
    setFilter,
    setSort,
    removeControl,
    changePage,
    changeLimit,
  } = usePaginationFiltersSort<User>()

  const { sorts, filters } = pagination.meta

  const [loading, setLoading] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const filterSchema = z.object({
    active: z.boolean().optional(),
  })

  const filterDefinitions: FilterDefinition[] = useMemo(
    () => [
      {
        key: "active",
        label: "Activo",
        value: pagination.meta.filters?.active,
        Component: (p: FilterComponentProps<boolean>) => (
          <FilterSelect<boolean>
            {...p}
            placeholder="Seleccione"
            allowClear
            options={[
              { label: "Activos", value: true },
              { label: "Inactivos", value: false },
            ]}
          />
        ),
      },
    ],
    [pagination.meta.filters]
  )

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await getUsers(pagination.meta)
      setPagination({ ...pagination, data: data.data, meta: { ...pagination.meta, ...data.meta } })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [valueUpdated])

  const handleSort = (key: string) => {
    const current = pagination.meta.sorts?.find((s) => Object.prototype.hasOwnProperty.call(s, key))
    const currentDirection = current ? current[key] : undefined
    const direction = currentDirection === undefined ? 1 : currentDirection === 1 ? -1 : undefined
    setSort(key, direction, key)
  }

  const handleFilterChange = (key: string, value: any) => {
    setFilter(key, value, key)
  }

  const handleClear = () => {
    filterDefinitions.forEach((f) => removeControl(f.key, "filter"))
    setDrawerOpen(false)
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
              value={pagination.meta.search ?? ''}
              onChange={(e) => setFilter('search', e.target.value, 'Búsqueda')}
              className="w-full sm:w-64"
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
        </div>
        <FilterSortBadgeList controls={controls} onRemove={removeControl} />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort('name')}>
                Nombre
                {sorts ? (sorts['name'] === 'asc' ? ' ▲' : sorts['name'] === 'desc' ? ' ▼' : '') : ''}
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort('email')}>
                Email
                {sorts ? (sorts['email'] === 'asc' ? ' ▲' : sorts['email'] === 'desc' ? ' ▼' : '') : ''}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.data.map((u) => (
              <TableRow key={u._id}>
                <TableCell>{u.name} {u.familyName}</TableCell>
                <TableCell>{u.email}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex justify-between">
          <PaginationLimitSelector value={pagination.meta.limit} onChange={changeLimit} />
          <Paginator className="justify-end" meta={pagination.meta} onChangePage={changePage} />
        </div>
        <FilterDrawer
          title="Filtros"
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          filters={filterDefinitions}
          schema={filterSchema}
          onChange={handleFilterChange}
          onClear={handleClear}
        />
      </div>
    </Spin>
  )
}
