"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Project } from "../models/project.model"
import { ProjectForm, ProjectFormData } from "./project-form"
import { createProject, updateProject } from "../services/project.service"
import { toast } from "sonner"
import { showError } from "@/components/showError"
import { useTaskToaster } from "@/features/tasks/hooks/use-task-toaster"

interface ProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: (project: Project) => void
  project?: Project | null
}

export function ProjectDialog({ open, onOpenChange, onSaved, project }: ProjectDialogProps) {
  const [loading, setLoading] = useState(false)
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null)

  useTaskToaster({ projectId: createdProjectId })

  const handleSubmit = async (data: ProjectFormData) => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('nombre', data.name)
      if (data.description) formData.append('descripcion', data.description)
      if (data.image) formData.append('imagen', data.image)

      const saved = project?._id
        ? await updateProject(project._id, formData)
        : await createProject(formData)

      if (!project?._id) {
        setCreatedProjectId((saved as any)?._id ?? null)
      }

      onSaved?.(saved)
    } catch (e) {
      toast.error(showError(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{project ? "Editar proyecto" : "Crear proyecto"}</DialogTitle>
        </DialogHeader>
        <ProjectForm project={project ?? undefined} onSubmit={handleSubmit} loading={loading} />
      </DialogContent>
    </Dialog>
  )
}