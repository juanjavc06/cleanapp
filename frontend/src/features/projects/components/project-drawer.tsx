"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { Project } from "../models/project.model"
import { ProjectDrawerForm, type DrawerFormData } from "./project-drawer/ProjectDrawerForm"
import { ProjectDrawerPreview } from "./project-drawer/ProjectDrawerPreview"
import { createProject, updateProject } from "../services/project.service"
import { toast } from "sonner"
import { showError } from "@/components/showError"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { listProjectCategories } from "../services/project-category.service"
import type { ProjectCategory } from "../models/project-category.model"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"

interface ProjectDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: (project: Project) => void
  project?: Project | null
}

export function ProjectDrawer({ open, onOpenChange, onSaved, project }: ProjectDrawerProps) {
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<{ name?: string; description?: string; content?: string; imagePreviewUrl?: string; bannerPreviewUrl?: string }>({})
  const [autoUpdate, setAutoUpdate] = useState(true)
  const [step, setStep] = useState<number>(project ? 1 : 1)
  const [buffer, setBuffer] = useState<DrawerFormData | null>(null)
  const [categories, setCategories] = useState<ProjectCategory[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined)

  const handleSubmit = async (data: DrawerFormData) => {
    setLoading(true)
    try {
      // New project: first submit advances to step 2 (category selection)
      if (!project && step === 1) {
        setBuffer(data)
        setPreview((prev) => ({ ...prev, ...data }))
        // Preload categories
        if (categories.length === 0) {
          try { setCategories(await listProjectCategories()) } catch {}
        }
        setStep(2)
        return
      }

      // Final submit (edit or step 2 of create)
      const payload = !project && buffer ? buffer : data
      const finalCategory = !project ? (selectedCategoryId ?? payload.categoryId) : undefined

      const formData = new FormData()
      formData.append('name', payload.name)
      if (payload.description) formData.append('description', payload.description)
      if ((payload as any).content) formData.append('content', (payload as any).content)
      if (!project && finalCategory) formData.append('categoryId', finalCategory)
      if (!project) formData.append('applyTemplate', 'true')
      if (payload.image) formData.append('image', payload.image)
      if (payload.banner) formData.append('banner', payload.banner)

      const saved = project?._id
        ? await updateProject(project._id, formData)
        : await createProject(formData)
      onSaved?.(saved)
    } catch (e) {
      toast.error(showError(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      setStep(project ? 1 : 1)
      setBuffer(null)
      setSelectedCategoryId(undefined)
    }
  }, [open, project])

  useEffect(() => {
    if (!project && step === 2 && categories.length === 0) {
      ;(async () => {
        try { setCategories(await listProjectCategories()) } catch {}
      })()
    }
  }, [project, step])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[100vh] overflow-auto">
        <SheetHeader>
          <SheetTitle>{project ? "Editar proyecto" : (step === 1 ? "Crear proyecto" : "Seleccionar categoría")}</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              {(!project && step === 2) ? (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Categoría</label>
                    <div className="grid grid-cols-1 gap-2">
                      {categories.map(c => (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => setSelectedCategoryId(c._id)}
                          className={`text-left rounded border px-3 py-2 ${selectedCategoryId === c._id ? 'border-primary' : 'border-muted'}`}
                        >
                          <div className="font-medium">{c.name}</div>
                          {c.description && <div className="text-xs text-muted-foreground">{c.description}</div>}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2">
                    <Button disabled={loading || !selectedCategoryId} onClick={() => handleSubmit(buffer || ({} as any))}>
                      {loading ? 'Creando...' : 'Crear proyecto'}
                    </Button>
                  </div>
                </div>
              ) : (
                <ProjectDrawerForm
                  project={project ?? undefined}
                  loading={loading}
                  onSubmit={handleSubmit}
                  onChange={(d) => { if (autoUpdate) setPreview(d) }}
                  includeCategory={false}
                />
              )}
            </div>
            <div className="sticky top-4 h-fit">
              <ProjectDrawerPreview data={preview} />
              {!project && step === 1 && (
                <div className="mt-4 flex justify-end">
                  <Button variant="default" onClick={() => buffer ? setStep(2) : handleSubmit(preview as any)}>
                    Siguiente
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

