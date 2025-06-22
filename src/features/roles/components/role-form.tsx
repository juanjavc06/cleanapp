"use client"

import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { Role } from "../models/role.model"
import { Textarea } from "@/components/ui/textarea"

import { Tree, TreeNode } from "@/components/ui/tree"
import {getPermissions} from "@/features/roles/services/role.service"

//  type TreeNode
// import { TreeSelect as Tree } from "@/components/ui/tree"

const schema = z.object({
  name: z.string().min(5, { message: "El nombre debe ser mayor a 5 caracteres" }),
  description: z.string().optional(),
  permissions: z.array(z.string()).optional(),
})

export type RoleFormData = z.infer<typeof schema>

interface RoleFormProps {
  role?: Role | null
  onSubmit: (data: RoleFormData) => void | Promise<void>
  loading?: boolean
  // treeData: TreeNode[]
}

export function RoleForm({ role, onSubmit, loading, }: RoleFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<RoleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      permissions: [],
    },
  })

  const [treeData, setTreeData] = useState([])

  useEffect(() => {
    fetchPermisos()
  }, [])

  useEffect(() => {
    if (role) {
      reset({
        name: role.name,
        description: role.description ?? "",
        permissions: role.permissions ?? [],
      })
    } else {
      reset({
        name: "",
        description: "",
        permissions: [],
      })
    }
  }, [role, reset])


  // Obtener y estructurar datos del servidor
  const fetchPermisos = async () => {
    try {
      const data = await getPermissions();
      console.log("data", data)
      const format = (perm: any, name = ''): TreeNode => {
        const fullName = name ? `${name}|${perm.name}` : perm.name;

        const node: TreeNode = {
          title: perm.title,
          key: fullName,
          value: fullName,
          name: fullName,
          description: perm.description,
        };

        if (Array.isArray(perm.permissions)) {
          node.children = perm.permissions.map((p: any) => format(p, fullName));
        }

        return node;
      };
      const formatted = data.map((p: any) => format(p));
      setTreeData(formatted);
    } catch (error) {
      console.error('Error cargando permisos', error);
    }
  };


  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <Input id="name" {...register("name")} />
        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
      </div>

      <div className="grid gap-2">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción
        </label>
        <Textarea id="description" {...register("description")} />
        {errors.description && (
          <span className="text-xs text-red-500">{errors.description.message}</span>
        )}
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">Permisos</label>
        <Controller
          control={control}
          name="permissions"
          render={({ field }) => (
            <Tree
              treeData={treeData}
              value={field.value ?? []}
              onChange={field.onChange}
            />
          )}
        />
        {errors.permissions && (
          <span className="text-xs text-red-500">Selecciona al menos un permiso</span>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  )
}
