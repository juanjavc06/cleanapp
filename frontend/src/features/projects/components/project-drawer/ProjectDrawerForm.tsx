"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { Project } from "../../models/project.model"
import Uploader, { type FileValue } from "@/components/uploader"
import RichTextEditor from "@/components/controllers/RichTextEditor"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { listProjectCategories } from "../../services/project-category.service"
import type { ProjectCategory } from "../../models/project-category.model"

export type DrawerFormValues = {
  name: string
  description?: string
  image?: FileValue
  banner?: FileValue
  content?: string
  categoryId?: string
}

export type DrawerFormData = {
  name: string
  description?: string
  image?: File | undefined
  banner?: File | undefined
  content?: string
  categoryId?: string
  imagePreviewUrl?: string
  bannerPreviewUrl?: string
}

interface ProjectDrawerFormProps {
  project?: Project | null
  loading?: boolean
  onSubmit: (data: DrawerFormData) => void | Promise<void>
  onChange?: (data: DrawerFormData) => void
  includeCategory?: boolean
}

export function ProjectDrawerForm({ project, loading, onSubmit, onChange, includeCategory = true }: ProjectDrawerFormProps) {
  const schema = useMemo(() => z.object({
    name: z.string().min(1, { message: "El nombre es requerido" }),
    description: z.string().optional(),
  }), [])

  const { register, handleSubmit, reset, watch, control, formState: { errors } } = useForm<DrawerFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", content: "", categoryId: undefined, image: null, banner: null },
  })

  const imageValue = watch("image")
  const bannerValue = watch("banner")
  const name = watch("name")
  const description = watch("description")
  const content = watch("content")
  const categoryId = watch("categoryId")

  const [categories, setCategories] = useState<ProjectCategory[]>([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const data = await listProjectCategories()
        if (mounted) setCategories(data)
      } catch {}
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    let imgPreview: string | undefined
    let bannerPreview: string | undefined

    if (imageValue instanceof File) {
      imgPreview = URL.createObjectURL(imageValue)
    }
    if (bannerValue instanceof File) {
      bannerPreview = URL.createObjectURL(bannerValue)
    }

    onChange?.({
      name: name || "",
      description: description || "",
      content: content || "",
      categoryId: includeCategory ? (categoryId || undefined) : undefined,
      image: imageValue instanceof File ? imageValue : undefined,
      banner: bannerValue instanceof File ? bannerValue : undefined,
      imagePreviewUrl: imgPreview,
      bannerPreviewUrl: bannerPreview,
    })
    return () => {
      if (imgPreview) URL.revokeObjectURL(imgPreview)
      if (bannerPreview) URL.revokeObjectURL(bannerPreview)
    }
  }, [imageValue, bannerValue, name, description, content, categoryId])

  useEffect(() => {
    if (project) {
      reset({ name: project.name, description: project.description ?? "", content: (project as any).content ?? "", categoryId: includeCategory ? (project as any).categoryId : undefined })
      onChange?.({ name: project.name, description: project.description ?? "", content: (project as any).content ?? "", categoryId: includeCategory ? (project as any).categoryId : undefined, imagePreviewUrl: project.image, bannerPreviewUrl: project.banner })
    } else {
      reset({ name: "", description: "", content: "", categoryId: includeCategory ? undefined : undefined, image: null, banner: null })
      onChange?.({ name: "", description: "", content: "", categoryId: includeCategory ? undefined : undefined })
    }
  }, [project, reset])

  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit({
        name: data.name,
        description: data.description,
        content: data.content,
        categoryId: includeCategory ? data.categoryId : undefined,
        image: data.image instanceof File ? data.image : undefined,
        banner: data.banner instanceof File ? data.banner : undefined,
      }))}
      className="space-y-4 bg-red"
    >
      <div className="grid gap-2  bg-red" >
        <label className="text-sm font-medium">Logo o imagen representativa</label>
        <Controller
          name="image"
          control={control}
          render={({ field }) => (
            <div className="w-100% flex justify-center">
              <div className="w-30 h-30">
                <Uploader name="image" value={field.value} onChange={field.onChange} placeholder="Subir logo" cropSquare />
              </div>
            </div>
          )}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium">Nombre</label>
        <Input id="name" {...register("name")} />
        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
      </div>
      {includeCategory && (
        <div className="grid gap-2">
          <label className="text-sm font-medium">Categoría</label>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      )}

      <div className="grid gap-2">
        <label htmlFor="description" className="text-sm font-medium">Descripción</label>
        <Input id="description" {...register("description")} />
        {errors.description && (
          <span className="text-xs text-red-500">{errors.description.message}</span>
        )}
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">Contenido</label>
        <Controller
          name="content"
          control={control}
          render={({ field }) => {
            return (
              <RichTextEditor
                value={field.value ?? ""}
                onChange={(html) => {
                  field.onChange(html as any)
                }}
              />
            )
          }}
        />
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">Banner</label>
        <Controller
          name="banner"
          control={control}
          render={({ field }) => (
            <div className="h-40">
              <Uploader name="banner" value={field.value} onChange={field.onChange} placeholder="Subir banner" />
            </div>
          )}
        />
      </div>
      <div className="pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Guardar"}
        </Button>
      </div>
    </form>
  )
}
