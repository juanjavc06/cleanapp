"use client"

import { useEffect, useState, useMemo } from "react"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Spin } from "@/components/spin"
import { Paginator } from "@/components/ui/paginator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FiPlus, FiEdit, FiTrash, FiDownload, FiArrowUp, FiArrowDown, FiFilter } from "react-icons/fi"
import { usePagination } from "@/hooks/use-pagination"
import type { Project } from "@/features/projects/models/project.model"
import { getProjects, deleteProject } from "@/features/projects/services/project.service"
import { ProjectDialog, ProjectDrawer } from "@/features/projects/components"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { toast } from "sonner"
import { showError } from "@/components/showError"
import { useControls } from "@/features/filters/hooks/use-controls"
import { FilterSortBadgeList } from "@/features/filters/components/FilterSortsBadgeList"
import { FilterDrawer, FilterSelect, type FilterDefinition, type FilterComponentProps } from "@/features/filters"
import { z } from "zod"

export default function ProjectsPage() {
  const { pagination, setPagination, updateMetaData, setFilter, setSort } = usePagination<Project>(1, 10)
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false)

    const { controls, setFilterControl, removeControl } = useControls({
    onFilterChange: (key, value) => setFilter(key, value),
  })

  const filterSchema = z.object({
    active: z.boolean().optional(),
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
    ],
    [pagination.meta.filters]
  )

  const handleFilterChange = (filter: FilterDefinition) => {
    setFilter(filter.key, filter.value)
    setFilterControl(filter)
  }

  const handleClearFilters = () => {
    filterDefinitions.forEach((f) =>
      handleFilterChange({ ...f, value: undefined })
    )
  }

  const loadProjects = async () => {
    setLoading(true)
    try {
      const data = await getProjects(pagination.meta)
      setPagination(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [
    pagination.meta.page,
    JSON.stringify(pagination.meta.filters),
    JSON.stringify(pagination.meta.sorts),
  ])

  const getSortDir = (key: string) =>
    (pagination.meta.sorts?.find((s) => s[key]) as Record<string, 1 | -1> | undefined)?.[key]

  const toggleSort = (key: string) => {
    const current = getSortDir(key)
    const next = current === 1 ? -1 : current === -1 ? undefined : 1
    setSort(key, next as 1 | -1 | undefined)
  }

  const handleExport = async () => {
    const { default: jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    let y = 10
    pagination.data.forEach((p, idx) => {
      doc.text(`${idx + 1}. ${p.name} - ${p.description ?? ''}`, 10, y)
      y += 10
    })
    doc.save('projects.pdf')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estas seguro de querer eliminar este proyecto?')) return
    try {
      await deleteProject(id)
      toast.success('Proyecto eliminado')
      await loadProjects()
    } catch (e) {
      toast.error(showError(e))
    }
  }

  return (
    <Spin spinning={loading}>
      <div className="p-4 space-y-4">
        <h1 className="text-xl font-bold">Proyectos</h1>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Buscar proyecto"
              className="w-full sm:w-64"
              onChange={(e) => setFilter('name', e.target.value || undefined)}
            />
            <Button variant="outline" onClick={() => setDrawerOpen(true)}>
              <FiFilter className="mr-2" />
              Filtros
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <FiDownload className="mr-2" />
              Export PDF
            </Button>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button onClick={() => { setSelectedProject(null); setCreateDrawerOpen(true) }}>
              <FiPlus className="mr-2" />
              Agregar proyecto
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
              <TableHead>Logo o imagen representativa</TableHead>
              <TableHead
                onClick={() => toggleSort('name')}
                className="cursor-pointer select-none"
              >
                Nombre
                {getSortDir('name') === 1 && <FiArrowUp className="inline ml-1" />}
                {getSortDir('name') === -1 && <FiArrowDown className="inline ml-1" />}
              </TableHead>
              <TableHead
                onClick={() => toggleSort('description')}
                className="cursor-pointer select-none"
              >
                Descripcion
                {getSortDir('description') === 1 && <FiArrowUp className="inline ml-1" />}
                {getSortDir('description') === -1 && <FiArrowDown className="inline ml-1" />}
              </TableHead>
              <TableHead className="text-end">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.data.map((p) => (
              <TableRow key={p._id}>
                <TableCell>
                  {p.image && (
                    <img src={p.image} alt={p.name} className="h-10 w-10 object-cover" />
                  )}
                </TableCell>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.description}</TableCell>
                <TableCell className="flex gap-2 justify-end">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => { setSelectedProject(p); setDialogOpen(true) }}
                      >
                        <FiEdit />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Editar</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handleDelete(p._id)}
                      >
                        <FiTrash />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Eliminar</TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex justify-end mt-4">
          <Paginator
            meta={pagination.meta}
            onChangePage={(page) => updateMetaData({ page })}
          />
        </div>
        <FilterDrawer
          title="Filtros"
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          filters={filterDefinitions}
          schema={filterSchema}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />
        <ProjectDrawer
          open={createDrawerOpen}
          onOpenChange={setCreateDrawerOpen}
          project={null}
          onSaved={() => {
            setCreateDrawerOpen(false)
            loadProjects()
          }}
        />
        <ProjectDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          project={selectedProject}
          onSaved={() => {
            setDialogOpen(false)
            setSelectedProject(null)
            loadProjects()
          }}
        />
      </div>
    </Spin>
  )
}