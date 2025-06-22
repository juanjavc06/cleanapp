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
} from "react-icons/fi"

import { usePaginationFiltersSort } from "@/hooks/use-pagination-filters-sort"
import { FilterSortBadgeList } from "@/components/FiltersBadgeList"
import {
  FilterDrawer,
  FilterSelect,
  FilterCheckbox,
} from "@/components/filters"
import { z } from "zod"
import type {
  FilterDefinition,
  FilterComponentProps,
} from "@/models/filter-definition"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@radix-ui/react-label"

export default function RolesPage() {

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
  } = usePaginationFiltersSort<Role>()

  const { sorts, filters } = pagination.meta

  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [currentId, setCurrentId] = useState<string | undefined>()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const filterSchema = z.object({
    editableCheckbox: z.boolean().optional(),
    editableSelect: z.boolean().optional(),
  })

  const filterDefinitions: FilterDefinition[] = useMemo(() => [
    {
      key: "editableCheckbox",
      label: "Editable",
      value: Boolean(pagination.meta.filters?.editableCheckbox),
      Component: (props: FilterComponentProps<boolean>) => (
        <div className="flex items-center space-x-2">
          <Checkbox
            id={"checkboxid"}
            checked={props.value ?? false}
            onCheckedChange={(checked) => props.onChange((checked == true) ? true : undefined)}
          />
          <Label htmlFor={"checkboxid"}>{"Checkvox"}</Label>
        </div>
      ),
    },
    {
      key: "editableSelect",
      label: "Editable (select)",
      value:
        (pagination.meta.filters?.editableSelect as boolean | undefined) ??
        false,
      Component: (p: FilterComponentProps<boolean>) => (
        <FilterSelect<boolean>
          {...p}
          placeholder="Seleccione"
          options={[
            { label: "Editable", value: true },
            { label: "No editable", value: false },
          ]}
        />
      ),
    },
  ],
    [pagination.meta.filters]
  )


  const loadRoles = async ({ _search = false } = {}) => {
    try {
      setLoading(true)
      const data = await getRoles(pagination.meta)
      setPagination({ ...pagination, data: data.data })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRoles()
  }, [valueUpdated])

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

  const handleSort = (key: string) => {
    const current = pagination.meta.sorts?.find((s) => Object.prototype.hasOwnProperty.call(s, key))
    const currentDirection = current ? current[key] : undefined

    const direction = currentDirection === undefined
      ? 1
      : (currentDirection === 1 ? -1 : undefined)

    setSort(key, direction, "Nombre")
  }

  const handleFilterChange = (key: string, value: any) => {
    setFilter(key, value, key)
  }

  const handleClear = () => {
    filterDefinitions.forEach((f) => removeControl(f.key, "filter"))
    setDrawerOpen(false)
  }

  return (
    <Spin spinning={loading} fullscreen>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Roles</h1>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Buscar roles..."
              value={pagination.meta.search ?? ""}
              onChange={(e) => setFilter("search", e.target.value, "Búsqueda")}
              className="w-full sm:w-64"
            />
            <Button variant="outline" onClick={() => setDrawerOpen(true)}>
              <FiFilter className="mr-2" />
              Filtros
            </Button>
            <Button variant="outline" onClick={() => console.log("Exportar CSV")}>
              <FiDownload className="mr-2" />
              Exportar
            </Button>
          </div>
          <Button onClick={() => handleEdit(undefined)}>
            <FiPlus className="mr-2" />
            Crear rol
          </Button>
        </div>
        <FilterSortBadgeList
          controls={controls}
          onRemove={removeControl}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort("name")}>
                Nombre
                {sorts ? (sorts["name"] === "asc" ? " ▲" : sorts["name"] === "desc" ? " ▼" : "") : ""}
              </TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.data.map((role) => (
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
            value={pagination.meta.limit}
            onChange={changeLimit}
          />
          <Paginator
            className="justify-end"
            meta={pagination.meta}
            onChangePage={changePage}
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
