"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getProjects, deleteProject } from "@/features/projects/services/project.service"
import type { Project } from "@/features/projects/models/project.model"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ProjectDialog, ProjectDrawer } from "@/features/projects/components"
import { Spin } from "@/components/spin"
import { toast } from "sonner"
import { showError } from "@/components/showError"

export default function ProjectCardsPage() {
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [query, setQuery] = useState("")
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await getProjects({ page: 1, perPage: 50, filters: query ? { name: query } : undefined } as any)
      setProjects(res.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function selectProject(id: string) {
    try {
      document.cookie = `lc_project=${id}; path=/; max-age=${60 * 60 * 24 * 30}`
    } catch {}
    router.push(`/admin/leads?project=${id}`)
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Estás seguro de eliminar este proyecto?')) return
    try {
      setLoading(true)
      await deleteProject(id)
      toast.success('Proyecto eliminado')
      await load()
    } catch (e) {
      toast.error(showError(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Spin spinning={loading}>
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold">Selecciona un proyecto</h1>
          <div className="flex items-center gap-2">
            <Input placeholder="Buscar proyecto" value={query} onChange={(e) => setQuery(e.target.value)} className="w-60" />
            <Button variant="outline" onClick={load}>Buscar</Button>
            <Button onClick={() => { setEditing(null); setCreateDrawerOpen(true) }}>Nuevo proyecto</Button>
          </div>
        </div>
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border rounded-lg bg-muted/30">
            <h2 className="text-2xl font-semibold mb-1">Aún no tienes ningún proyecto</h2>
            <p className="text-sm text-muted-foreground mb-4">¡Comienza ahora!</p>
            <Button onClick={() => { setEditing(null); setCreateDrawerOpen(true) }}>
              Crear proyecto
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {projects.map((p) => (
              <Card key={p._id} className="overflow-hidden">
                <CardHeader>
                  <CardTitle className="truncate">{p.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt={p.name} className="w-full h-40 object-cover rounded" />
                  ) : (
                    <div className="w-full h-40 bg-muted rounded flex items-center justify-center text-muted-foreground">
                      Sin imagen
                    </div>
                  )}
                  {p.description && (
                    <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{p.description}</p>
                  )}
                </CardContent>
                <CardFooter className="flex justify-between gap-2">
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => { setEditing(p); setDialogOpen(true) }}>Editar</Button>
                    <Button variant="destructive" onClick={() => handleDelete(p._id)}>Eliminar</Button>
                  </div>
                  <Button onClick={() => selectProject(p._id)}>Seleccionar</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
        <ProjectDrawer
          open={createDrawerOpen}
          onOpenChange={setCreateDrawerOpen}
          project={null}
          onSaved={() => {
            setCreateDrawerOpen(false)
            load()
          }}
        />
        <ProjectDialog
          open={dialogOpen}
          onOpenChange={(o) => { if (!o) setEditing(null); setDialogOpen(o) }}
          project={editing ?? undefined}
          onSaved={() => {
            setDialogOpen(false)
            setEditing(null)
            load()
          }}
        />
      </div>
    </Spin>
  )
}

