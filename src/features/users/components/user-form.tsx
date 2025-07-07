"use client"

import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import type { User } from "../models/user.model"
import { ColorPickerPopover } from "@/components/controllers/colorSelector"
import { SelectRol } from "@/features/roles/components/controllers/selectRoles"
import { DialogFooter } from "@/components/ui/dialog"

const schema = z.object({
  name: z.string().min(2, { message: "El nombre es obligatorio" }),
  familyName: z.string().optional(),
  email: z.string().email("Correo inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres").optional(),
  color: z.string().optional(),
  active: z.boolean(),
  rolId: z.string().min(1, "Selecciona un rol"),
})

export type UserFormData = z.infer<typeof schema>

interface UserFormProps {
  user?: User | null
  onSubmit: (data: UserFormData) => void | Promise<void>
  loading?: boolean
}

export function UserForm({ user, onSubmit, loading, roles }: UserFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      familyName: "",
      email: "",
      password: "",
      color: "",
      active: true,
      rolId: "",
    },
  })

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        familyName: user.familyName ?? "",
        email: user.email,
        password: "",
        color: user.color ?? "",
        active: user.active,
        rolId: user.rolId,
      })
    }
  }, [user, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2 justify-center">
          <label className="text-sm font-medium">Color</label>
          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <ColorPickerPopover value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
        <div className="grid gap-2 justify-center">
          <label className="text-sm font-medium">Activo</label>
          <Controller
            name="active"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium">Nombre</label>
          <Input id="name" placeholder="Nombre del Usuario" {...register("name")} />
          {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
        </div>

        <div className="grid gap-2">
          <label htmlFor="familyName" className="text-sm font-medium">Apellido</label>
          <Input id="familyName" {...register("familyName")} />
        </div>
      </div>


      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium">Correo electrónico</label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
      </div>

      <Controller
        name="rolId"
        control={control}
        render={({ field }) => (
          <SelectRol
            value={field.value}
            onChange={field.onChange}
            onAddRole={() => {
              // abrir modal de nuevo rol
              console.log("Agregar nuevo rol")
            }}
            onOptionClick={(action, id) => {
              console.log(`Acción: ${action} sobre rol ${id}`)
              // abrir edición o eliminar
            }}
          />
        )}
      />

      <DialogFooter>
        <div className="flex justify-end">
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </DialogFooter>
    </form>
  )
}
