"use client"

import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
// import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import type { User } from "../models/user.model"
import { ColorPickerPopover } from "@/components/controllers/colorSelector"
// import { SelectRol } from "@/features/roles/components/controllers/selectRoles"
import { DialogFooter } from "@/components/ui/dialog"

import { Role } from "@/features/roles/models/role.model"
import { Select } from "@/components/select"
import { RoleSelectAdapter } from "@/features/roles/components/controllers/selectRoles"
import { RoleDialog } from "@/features/roles/components"
import Uploader, { FileValue } from "@/components/uploader"

const schema = z.object({
  name: z.string().min(2, { message: "El nombre es obligatorio" }),
  familyName: z.string().min(2, { message: "El apellido es obligatorio" }),
  email: z.string().email("Correo inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres").optional(),
  color: z.string().optional(),
  active: z.boolean(),
  // avatar: z.any(),
  // Avatar NO obligatorio: acepta lo que sea o nada
  avatar: z.any().optional().nullable(),
  rol_id: z.string({ message: "Debe seleccionar un rol" }).min(1, { message: "Debes seleccionar un rol" }),
})

export type UserFormData = z.infer<typeof schema>;

interface UserFormProps {
  user?: User | null
  onSubmit: (data: UserFormData) => void | Promise<void>
  loading?: boolean
}

export function UserForm({ user, onSubmit, loading, }: UserFormProps) {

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
      rol_id: undefined,
      avatar: null,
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
        rol_id: user.rol_id,
        avatar: user.avatar,
      })
    }
  }, [user, reset])

  const [roleDialogOpen, setRoleDialogOpen] = useState(false)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      <div className="flex justify-center">
        <label className="relative cursor-pointer w-27 h-27 border border-dashed border-gray-300 rounded-md overflow-hidden hover:shadow transition">
          <Controller
            name="avatar"
            control={control}
            render={({ field }) => (
              <Uploader
                name="avatar"
                value={field.value}
                onChange={(v) => field.onChange(v)}
              />
            )}
          />
        </label>
        {/* {errors.avatar && <span className="text-xs text-red-500">{errors.avatar.message}</span>} */}
      </div>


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
          {errors.color && <span className="text-xs text-red-500">{errors.color.message}</span>}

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
          {errors.active && <span className="text-xs text-red-500">{errors.active.message}</span>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium">Nombres</label>
          <Input id="name" placeholder="Juan" {...register("name")} />
          {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
        </div>

        <div className="grid gap-2">
          <label htmlFor="familyName" className="text-sm font-medium">Apellidos</label>
          <Input id="familyName" placeholder="Garcia" {...register("familyName")} />
          {errors.familyName && <span className="text-xs text-red-500">{errors.familyName.message}</span>}

        </div>
      </div>
      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium">Correo electrónico</label>
        <Input id="email" type="email" placeholder="juangarcia@empresa.com" {...register("email")} />
        {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
      </div>
      <div className="grid gap-2">
        <label htmlFor="password" className="text-sm font-medium">Contraseña</label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password && <span className="text-xs text-red-500">{errors.password.message}</span>}
      </div>
      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium">Rol</label>
        <Controller
          name="rol_id"
          control={control}
          render={({ field }) => (
            <Select<Role>
              adapter={RoleSelectAdapter}
              value={field.value}
              onChange={field.onChange}
              onAdd={() => setRoleDialogOpen(true)}

            />
          )}
        />
        {errors.rol_id && (
          <span className="text-xs text-red-500">{errors.rol_id.message}</span>
        )}
      </div>
      <DialogFooter>
        <div className="flex justify-end">
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </DialogFooter>
      <RoleDialog
        open={roleDialogOpen}
        onOpenChange={() => { }}
        onSaved={(open) => setRoleDialogOpen(false)}
      />
    </form>
  )
}
