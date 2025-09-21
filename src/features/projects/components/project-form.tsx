"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import type { Project } from "../models/project.model"

export type ProjectFormData = {
  name: string
  description?: string
  image?: File
}

type ProjectFormValues = {
  name: string
  description?: string
  image?: FileList
}

interface ProjectFormProps {
  project?: Project | null
  onSubmit: (data: ProjectFormData) => void | Promise<void>
  loading?: boolean
}

export function ProjectForm({ project, onSubmit, loading }: ProjectFormProps) {
  const schema = z.object({
    name: z.string().min(1, { message: "El nombre es requerido" }),
    description: z.string().optional(),
  })

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "" },
  })

  const [preview, setPreview] = useState<string | undefined>()

  const imageFiles = watch("image")

  useEffect(() => {
    if (imageFiles && imageFiles[0]) {
      const url = URL.createObjectURL(imageFiles[0])
      setPreview(url)
      return () => URL.revokeObjectURL(url)
    }
  }, [imageFiles])

  useEffect(() => {
    if (project) {
      reset({ name: project.name, description: project.description ?? "" })
      setPreview(project.image)
    } else {
      reset({ name: "", description: "" })
      setPreview(undefined)
    }
  }, [project, reset])

  return (
    <form
      onSubmit={handleSubmit((data) =>
        onSubmit({
          name: data.name,
          description: data.description,
          image: data.image?.[0],
        })
      )}
      className="space-y-4"
    >
      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium">Nombre</label>
        <Input id="name" {...register("name")} />
        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
      </div>
      <div className="grid gap-2">
        <label htmlFor="description" className="text-sm font-medium">Descripcion</label>
        <Input id="description" {...register("description")} />
        {errors.description && (
          <span className="text-xs text-red-500">{errors.description.message}</span>
        )}
      </div>
      <div className="grid gap-2">
        <label htmlFor="image" className="text-sm font-medium">Imagen</label>
        <Input id="image" type="file" accept="image/*" {...register("image")} />
        {preview && (
          <img src={preview} alt="preview" className="h-20 w-20 object-cover" />
        )}
      </div>
      <DialogFooter>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}